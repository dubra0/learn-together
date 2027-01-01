import BackgroundTasks
import Capacitor
import Foundation
import UIKit
import UserNotifications

/// The app's page, with our own plugin added (Main.storyboard opens this class, see codemagic.yaml).
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(PostSendPlugin())
    }
}

/// A post is sent by the phone itself (used by post-send.js): it goes on when the person leaves the app.
/// iOS 26 and newer also shows the percent on the lock screen and at the top of the screen; an older iPhone says when it is done.
@objc(PostSendPlugin)
public class PostSendPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PostSendPlugin"
    public let jsName = "PostSend"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "go", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hold", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "state", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise)
    ]

    @objc func write(_ call: CAPPluginCall) {
        guard let job = call.getString("job"), let key = call.getString("key"), let data = Data(base64Encoded: call.getString("data") ?? "") else {
            call.reject("write")
            return
        }
        let first = call.getBool("first") ?? false
        PostSender.shared.write(job, key, data, first) { error in
            if let error = error { call.reject("write: \(error.localizedDescription)") } else { call.resolve() }
        }
    }

    @objc func go(_ call: CAPPluginCall) {
        guard let job = call.getString("job"), let text = call.getString("plan")?.data(using: .utf8),
              let plan = (try? JSONSerialization.jsonObject(with: text)) as? [String: Any] else {
            call.reject("go")
            return
        }
        PostSender.shared.go(job, plan) { call.resolve() }
    }

    @objc func hold(_ call: CAPPluginCall) {
        PostSender.shared.holdOn()
        call.resolve()
    }

    @objc func state(_ call: CAPPluginCall) {
        PostSender.shared.state(call.getString("job") ?? "") { call.resolve($0) }
    }

    @objc func cancel(_ call: CAPPluginCall) {
        PostSender.shared.cancel(call.getString("job") ?? "") { call.resolve() }
    }
}

/// The sending itself. Everything is written down in Application Support/postsend/(job)/plan.json, because iOS may end the app
/// in the meantime and open it again, unseen, when the files have arrived. All of it runs on one queue (q).
final class PostSender: NSObject, URLSessionDataDelegate {
    static let shared = PostSender()
    static let name = "com.learntogether.live.post"

    /// iOS waits for this after it opened the app only for our files (AppDelegate)
    var wake: (() -> Void)?

    private let q = DispatchQueue(label: "lt.post.send")
    private var ready = false
    private var running = Set<String>()
    private var sent: [String: [String: Double]] = [:]
    private var answers: [Int: Data] = [:]
    private var tries: [String: Int] = [:]
    private var cards: [String: AnyObject] = [:]
    private var awake = UIBackgroundTaskIdentifier.invalid

    private lazy var session: URLSession = {
        let c = URLSessionConfiguration.background(withIdentifier: PostSender.name)
        c.isDiscretionary = false
        c.sessionSendsLaunchEvents = true
        c.timeoutIntervalForResource = 24 * 3600
        let o = OperationQueue()
        o.maxConcurrentOperationCount = 1
        o.underlyingQueue = q
        return URLSession(configuration: c, delegate: self, delegateQueue: o)
    }()

    private let root: URL = {
        let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("postsend", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }()

    // MARK: what is written down

    private func good(_ s: String) -> Bool {
        return !s.isEmpty && s.count <= 64 && s.range(of: "^[A-Za-z0-9_-]+$", options: .regularExpression) != nil
    }

    private func dir(_ id: String) -> URL { return root.appendingPathComponent(id, isDirectory: true) }

    private func load(_ id: String) -> [String: Any]? {
        guard good(id), let d = try? Data(contentsOf: dir(id).appendingPathComponent("plan.json")) else { return nil }
        return (try? JSONSerialization.jsonObject(with: d)) as? [String: Any]
    }

    private func save(_ id: String, _ plan: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: plan) else { return }
        try? FileManager.default.createDirectory(at: dir(id), withIntermediateDirectories: true)
        // (readable while the phone is locked, otherwise it would stop there)
        try? d.write(to: dir(id).appendingPathComponent("plan.json"), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// which files is iOS already sending? (asked once after every opening)
    private func prepared(_ then: @escaping () -> Void) {
        if ready { then(); return }
        session.getAllTasks { tasks in
            self.q.async {
                for t in tasks where t.state == .running || t.state == .suspended { self.running.insert(t.taskDescription ?? "") }
                self.ready = true
                then()
            }
        }
    }

    // MARK: what the page asks for

    func write(_ id: String, _ key: String, _ data: Data, _ first: Bool, _ done: @escaping (Error?) -> Void) {
        q.async {
            guard self.good(id), self.good(key) else { done(NSError(domain: "PostSend", code: 1)); return }
            let f = self.dir(id).appendingPathComponent(key + ".bin")
            do {
                if first {
                    try FileManager.default.createDirectory(at: self.dir(id), withIntermediateDirectories: true)
                    try data.write(to: f, options: [.completeFileProtectionUntilFirstUserAuthentication])
                } else {
                    let h = try FileHandle(forWritingTo: f)
                    h.seekToEndOfFile()
                    h.write(data)
                    h.closeFile()
                }
                done(nil)
            } catch { done(error) }
        }
    }

    func go(_ id: String, _ add: [String: Any], _ done: @escaping () -> Void) {
        q.async {
            self.prepared {
                guard self.good(id) else { done(); return }
                var plan = self.load(id) ?? [:]
                for (k, v) in add where k != "files" { plan[k] = v }
                var files = plan["files"] as? [String: [String: Any]] ?? [:]
                for (k, f) in add["files"] as? [String: [String: Any]] ?? [:] where self.good(k) { files[k] = f }
                plan["files"] = files
                self.save(id, plan)
                if add["row"] != nil && plan["posted"] == nil {
                    if #available(iOS 26.0, *) { self.card(id, plan["words"] as? [String: String] ?? [:]) }
                }
                self.step(id)
                if add["row"] != nil { self.letGo() }
                done()
            }
        }
    }

    func state(_ id: String, _ done: @escaping ([String: Any]) -> Void) {
        q.async {
            self.prepared {
                guard let plan = self.load(id) else { done(["found": false]); return }
                let files = plan["files"] as? [String: [String: Any]] ?? [:]
                let posted = plan["posted"] as? Bool ?? false
                done([
                    "found": true,
                    "ok": files.filter { $0.value["ok"] != nil }.map { $0.key },
                    "sent": self.sent[id] ?? [:],
                    "waiting": false,
                    "posted": posted,
                    "dead": plan["dead"] as? String ?? "",
                    "row": posted ? (plan["answer"] as? String ?? "") : (plan["row"] != nil ? "1" : "")
                ])
                self.step(id)   // (a file that iOS dropped is started again)
            }
        }
    }

    func cancel(_ id: String, _ done: @escaping () -> Void) {
        q.async {
            guard self.good(id) else { done(); return }
            try? FileManager.default.removeItem(at: self.dir(id))
            self.sent[id] = nil
            self.close(id, false)
            self.session.getAllTasks { tasks in
                for t in tasks where (t.taskDescription ?? "").hasPrefix(id + "|") { t.cancel() }
                done()
            }
            self.letGo()
        }
    }

    /// the film is still being made lighter in the page: iOS gives about half a minute for it outside the app
    func holdOn() {
        DispatchQueue.main.async {
            guard self.awake == .invalid else { return }
            self.awake = UIApplication.shared.beginBackgroundTask(withName: "post") { self.sleepNow() }
        }
    }

    private func letGo() { DispatchQueue.main.async { self.sleepNow() } }

    private func sleepNow() {
        guard awake != .invalid else { return }
        UIApplication.shared.endBackgroundTask(awake)
        awake = .invalid
    }

    // MARK: the files, then the post

    private func step(_ id: String) {
        guard let plan = load(id), plan["posted"] == nil, plan["dead"] == nil else { return }
        let auth = plan["auth"] as? [String: String] ?? [:]
        var all = true
        for (k, f) in plan["files"] as? [String: [String: Any]] ?? [:] where f["ok"] == nil && f["skip"] == nil {
            all = false
            start(id, k, f["url"] as? String, auth, ["Content-Type": f["type"] as? String ?? "application/octet-stream", "Cache-Control": "max-age=604800", "x-upsert": "false"])
        }
        guard all, let row = plan["row"] as? [String: String], !running.contains(id + "|_row") else { return }
        let f = dir(id).appendingPathComponent("_row.bin")
        try? (row["body"] ?? "").data(using: .utf8)?.write(to: f, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        start(id, "_row", row["url"], auth, ["Content-Type": "application/json", "Prefer": "return=representation"])
    }

    private func start(_ id: String, _ key: String, _ url: String?, _ auth: [String: String], _ head: [String: String]) {
        let tag = id + "|" + key
        let f = dir(id).appendingPathComponent(key + ".bin")
        guard !running.contains(tag) else { return }
        guard let u = URL(string: url ?? ""), FileManager.default.fileExists(atPath: f.path) else { fail(id, key, "the file is not on the phone any more"); return }
        running.insert(tag)
        var r = URLRequest(url: u)
        r.httpMethod = "POST"
        for (k, v) in head { r.setValue(v, forHTTPHeaderField: k) }
        r.setValue("Bearer " + (auth["key"] ?? ""), forHTTPHeaderField: "Authorization")
        r.setValue(auth["apikey"], forHTTPHeaderField: "apikey")
        let t = session.uploadTask(with: r, fromFile: f)
        t.taskDescription = tag
        t.priority = URLSessionTask.highPriority
        t.resume()
    }

    private func fail(_ id: String, _ key: String, _ why: String) {
        guard var plan = load(id) else { return }
        var files = plan["files"] as? [String: [String: Any]] ?? [:]
        if files[key]?["opt"] as? Bool == true {
            files[key]?["skip"] = true
            plan["files"] = files
            save(id, plan)
            step(id)
            return
        }
        plan["dead"] = why
        save(id, plan)
        close(id, false)
        // (an old pass is no failure: the page goes on with a new one when the app is opened)
        tell(plan, why == "jwt" ? "net" : "bad")
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didSendBodyData bytesSent: Int64, totalBytesSent: Int64, totalBytesExpectedToSend: Int64) {
        let p = (task.taskDescription ?? "").components(separatedBy: "|")
        guard p.count == 2, totalBytesExpectedToSend > 0 else { return }
        sent[p[0], default: [:]][p[1]] = Double(totalBytesSent) / Double(totalBytesExpectedToSend)
        tick(p[0])
    }

    func urlSession(_ session: URLSession, dataTask: URLSessionDataTask, didReceive data: Data) {
        answers[dataTask.taskIdentifier, default: Data()].append(data)
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        let tag = task.taskDescription ?? ""
        let p = tag.components(separatedBy: "|")
        let text = String(data: answers.removeValue(forKey: task.taskIdentifier) ?? Data(), encoding: .utf8) ?? ""
        running.remove(tag)
        guard p.count == 2, var plan = load(p[0]) else { return }
        let id = p[0], key = p[1], low = text.lowercased()
        let code = (task.response as? HTTPURLResponse)?.statusCode ?? 0
        let good = (code >= 200 && code < 300) || (key != "_row" && (low.contains("already exists") || low.contains("duplicate")))
        if error == nil && good {
            tries[tag] = nil
            if key == "_row" {
                plan["posted"] = true
                plan["answer"] = text
                save(id, plan)
                for f in (try? FileManager.default.contentsOfDirectory(at: dir(id), includingPropertiesForKeys: nil)) ?? [] where f.pathExtension == "bin" { try? FileManager.default.removeItem(at: f) }
                close(id, true)
                tell(plan, "done")
            } else {
                var files = plan["files"] as? [String: [String: Any]] ?? [:]
                files[key]?["ok"] = true
                plan["files"] = files
                save(id, plan)
                sent[id, default: [:]][key] = 1
                tick(id)
                step(id)
            }
            return
        }
        if let e = error as NSError?, e.code == NSURLErrorCancelled { return }
        if code == 401 || low.contains("jwt") || low.contains("jws") || low.contains("claim timestamp") || low.contains("expired") { fail(id, key, "jwt"); return }
        // no answer, a tired server, or the brake against spam: again, a few times
        let n = (tries[tag] ?? 0) + 1
        if error != nil || code == 0 || code == 408 || code == 429 || code >= 500 || low.contains("slow_down") {
            tries[tag] = n
            if n <= 8 {
                running.insert(tag)   // (so nothing else starts it before its time)
                q.asyncAfter(deadline: .now() + .seconds(min(20, 1 << n))) {
                    guard key == "_row", error != nil else {
                        self.running.remove(tag)
                        self.step(id)
                        return
                    }
                    self.look(id, tag)
                }
                return
            }
        }
        let said = (text.data(using: .utf8).flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any])?["message"] as? String
        fail(id, key, said ?? error?.localizedDescription ?? "error \(code)")
    }

    /// The post was sent but no answer came: is it there already? (so it is never posted twice)
    private func look(_ id: String, _ tag: String) {
        guard let plan = load(id), let u = URL(string: (plan["row"] as? [String: String])?["check"] ?? "") else { running.remove(tag); return }
        let auth = plan["auth"] as? [String: String] ?? [:]
        var r = URLRequest(url: u)
        r.setValue("Bearer " + (auth["key"] ?? ""), forHTTPHeaderField: "Authorization")
        r.setValue(auth["apikey"], forHTTPHeaderField: "apikey")
        URLSession.shared.dataTask(with: r) { data, _, _ in
            self.q.async {
                self.running.remove(tag)
                let rows = data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [Any]
                guard let rows = rows, !rows.isEmpty, var now = self.load(id) else { self.step(id); return }
                now["posted"] = true
                now["answer"] = String(data: data ?? Data(), encoding: .utf8) ?? ""
                self.save(id, now)
                self.close(id, true)
                self.tell(now, "done")
            }
        }.resume()
    }

    func urlSessionDidFinishEvents(forBackgroundURLSession session: URLSession) {
        DispatchQueue.main.async {
            self.wake?()
            self.wake = nil
        }
    }

    /// iOS opened the app, unseen, because files have arrived: the delegate methods above are called after this
    func woken(_ done: @escaping () -> Void) {
        wake = done
        q.async { self.prepared {} }
    }

    // MARK: the percent outside the app

    private func percent(_ id: String) -> Int {
        var a = 0.0, b = 0.0
        for (k, f) in load(id)?["files"] as? [String: [String: Any]] ?? [:] where f["skip"] == nil {
            let z = max(1, (f["size"] as? NSNumber)?.doubleValue ?? 1)
            b += z
            a += z * (f["ok"] != nil ? 1 : sent[id]?[k] ?? 0)
        }
        return b > 0 ? min(99, Int(a / b * 99)) : 0
    }

    private var lastTick = Date.distantPast
    private func tick(_ id: String) {
        guard cards[id] != nil, Date().timeIntervalSince(lastTick) > 0.5 else { return }
        lastTick = Date()
        if #available(iOS 26.0, *), let t = cards[id] as? BGContinuedProcessingTask {
            let n = percent(id)
            let w = load(id)?["words"] as? [String: String] ?? [:]
            t.progress.completedUnitCount = Int64(n)
            t.updateTitle(w["title"] ?? "Learn Together", subtitle: (w["gone"] ?? "{n}%").replacingOccurrences(of: "{n}", with: String(n)))
        }
    }

    private func close(_ id: String, _ ok: Bool) {
        if #available(iOS 26.0, *), let t = cards[id] as? BGContinuedProcessingTask {
            if ok { t.progress.completedUnitCount = 100 }
            t.setTaskCompleted(success: ok)
        }
        cards[id] = nil
    }

    /// iOS 26: the card with the percent (lock screen, top of the screen). Without it the post is sent all the same.
    @available(iOS 26.0, *)
    private func card(_ id: String, _ words: [String: String]) {
        guard cards[id] == nil else { return }
        let name = PostSender.name + "." + id.replacingOccurrences(of: "-", with: "")
        let title = words["title"] ?? "Learn Together"
        DispatchQueue.main.async {
            let ok = BGTaskScheduler.shared.register(forTaskWithIdentifier: name, using: self.q) { task in
                guard let t = task as? BGContinuedProcessingTask, let plan = self.load(id), plan["posted"] == nil, plan["dead"] == nil else {
                    task.setTaskCompleted(success: true)
                    return
                }
                t.progress.totalUnitCount = 100
                self.cards[id] = t
                t.expirationHandler = {   // closed by the person or by iOS: only the card goes, the files are sent by iOS itself
                    self.q.async { self.close(id, false) }
                }
                self.tick(id)
            }
            guard ok else { return }
            let r = BGContinuedProcessingTaskRequest(identifier: name, title: title, subtitle: (words["gone"] ?? "{n}%").replacingOccurrences(of: "{n}", with: "0"))
            r.strategy = .fail
            do { try BGTaskScheduler.shared.submit(r) } catch { print("PostSend: no card", error) }
        }
    }

    /// It is over, and the person is somewhere else: say so.
    private func tell(_ plan: [String: Any], _ key: String) {
        let w = plan["words"] as? [String: String] ?? [:]
        DispatchQueue.main.async {
            guard UIApplication.shared.applicationState != .active else { return }
            let c = UNMutableNotificationContent()
            c.title = w[key] ?? "Learn Together"
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "lt-post", content: c, trigger: nil))
        }
    }
}
