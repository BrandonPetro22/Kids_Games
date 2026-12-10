import SwiftUI
import AVFoundation

// MARK: - Voice helper (speaks words out loud, no reading needed)
final class Voice {
    static let shared = Voice()
    private let synth = AVSpeechSynthesizer()
    func say(_ text: String) {
        synth.stopSpeaking(at: .immediate)
        let u = AVSpeechUtterance(string: text)
        u.rate = 0.42
        u.pitchMultiplier = 1.4
        synth.speak(u)
    }
}

// MARK: - Home screen
struct ContentView: View {
    @State private var screen = 0   // 0 home, 1 balloons, 2 animals, 3 colors, 4 paint
    var body: some View {
        ZStack {
            switch screen {
            case 1: BalloonGame(back: { screen = 0 })
            case 2: AnimalGame(back: { screen = 0 })
            case 3: ColorGame(back: { screen = 0 })
            case 4: PaintGame(back: { screen = 0 })
            default: HomeView(pick: { screen = $0 })
            }
        }
        .animation(.spring(), value: screen)
    }
}

struct HomeView: View {
    var pick: (Int) -> Void
    @State private var bounce = false
    let tiles: [(String, Color, Int, String)] = [
        ("🎈", .pink, 1, "Balloon pop!"),
        ("🐶", .orange, 2, "Animal friends!"),
        ("🌈", .purple, 3, "Find the color!"),
        ("🎨", .teal, 4, "Let's paint!")
    ]
    var body: some View {
        ZStack {
            LinearGradient(colors: [.yellow, .pink, .purple], startPoint: .top, endPoint: .bottom)
                .ignoresSafeArea()
            VStack(spacing: 30) {
                Text("⭐️ Play Time ⭐️")
                    .font(.system(size: 54, weight: .heavy, design: .rounded))
                    .foregroundColor(.white)
                    .scaleEffect(bounce ? 1.08 : 0.95)
                LazyVGrid(columns: [GridItem(), GridItem()], spacing: 30) {
                    ForEach(tiles, id: \.2) { t in
                        Button {
                            Voice.shared.say(t.3)
                            pick(t.2)
                        } label: {
                            Text(t.0)
                                .font(.system(size: 110))
                                .frame(width: 230, height: 230)
                                .background(t.1.gradient)
                                .clipShape(RoundedRectangle(cornerRadius: 50))
                                .shadow(radius: 10)
                                .rotationEffect(.degrees(bounce ? 3 : -3))
                        }
                    }
                }
            }
        }
        .onAppear {
            withAnimation(.easeInOut(duration: 1).repeatForever()) { bounce = true }
        }
    }
}

struct BackButton: View {
    var action: () -> Void
    var body: some View {
        Button(action: action) {
            Text("🏠").font(.system(size: 50))
                .padding(12).background(.white.opacity(0.8)).clipShape(Circle())
        }
    }
}

// MARK: - Balloon pop
struct Balloon: Identifiable {
    let id = UUID()
    var x: CGFloat
    var y: CGFloat
    var color: Color
    var speed: CGFloat
}

struct BalloonGame: View {
    var back: () -> Void
    @State private var balloons: [Balloon] = []
    @State private var score = 0
    @State private var pops: [(UUID, CGPoint)] = []
    let colors: [Color] = [.red, .blue, .green, .yellow, .orange, .purple, .pink]
    let names = ["red", "blue", "green", "yellow", "orange", "purple", "pink"]
    let timer = Timer.publish(every: 0.03, on: .main, in: .common).autoconnect()

    var body: some View {
        GeometryReader { geo in
            ZStack {
                LinearGradient(colors: [.cyan, .blue.opacity(0.6)], startPoint: .top, endPoint: .bottom)
                    .ignoresSafeArea()
                ForEach(balloons) { b in
                    BalloonShape(color: b.color)
                        .position(x: b.x, y: b.y)
                        .onTapGesture { pop(b) }
                }
                ForEach(pops, id: \.0) { p in
                    Text("💥").font(.system(size: 90)).position(p.1)
                }
                VStack {
                    HStack {
                        BackButton(action: back)
                        Spacer()
                        Text("⭐️ \(score)")
                            .font(.system(size: 48, weight: .heavy, design: .rounded))
                            .foregroundColor(.white)
                    }.padding()
                    Spacer()
                }
            }
            .onReceive(timer) { _ in
                for i in balloons.indices { balloons[i].y -= balloons[i].speed }
                balloons.removeAll { $0.y < -150 }
                if balloons.count < 6 && Int.random(in: 0..<20) == 0 {
                    balloons.append(Balloon(x: .random(in: 80...(geo.size.width - 80)),
                                            y: geo.size.height + 120,
                                            color: colors.randomElement()!,
                                            speed: .random(in: 1.5...3.5)))
                }
            }
        }
    }

    func pop(_ b: Balloon) {
        guard let i = balloons.firstIndex(where: { $0.id == b.id }) else { return }
        let name = names[colors.firstIndex(of: b.color) ?? 0]
        score += 1
        Voice.shared.say(score % 10 == 0 ? "Wow! \(score) balloons! You're amazing!" : "Pop! \(name)!")
        let id = UUID()
        pops.append((id, CGPoint(x: b.x, y: b.y)))
        balloons.remove(at: i)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { pops.removeAll { $0.0 == id } }
    }
}

struct BalloonShape: View {
    var color: Color
    var body: some View {
        VStack(spacing: 0) {
            Ellipse().fill(color.gradient).frame(width: 120, height: 150)
                .overlay(Ellipse().fill(.white.opacity(0.4)).frame(width: 25, height: 40).offset(x: -25, y: -35))
            Rectangle().fill(.white).frame(width: 2, height: 60)
        }
    }
}

// MARK: - Animal friends
struct AnimalGame: View {
    var back: () -> Void
    @State private var wiggle: String? = nil
    let animals: [(String, String)] = [
        ("🐶", "Woof woof! I'm a doggy!"), ("🐱", "Meow! I'm a kitty!"),
        ("🐮", "Moooo! I'm a cow!"), ("🐷", "Oink oink! I'm a piggy!"),
        ("🦁", "Roar! I'm a lion!"), ("🐸", "Ribbit ribbit! I'm a froggy!"),
        ("🐵", "Ooh ooh ah ah! I'm a monkey!"), ("🦆", "Quack quack! I'm a duck!"),
        ("🐘", "Pawoo! I'm an elephant!"), ("🐔", "Bawk bawk! I'm a chicken!"),
        ("🐑", "Baaa! I'm a sheep!"), ("🦉", "Hoo hoo! I'm an owl!")
    ]
    var body: some View {
        ZStack {
            LinearGradient(colors: [.green, .mint], startPoint: .top, endPoint: .bottom).ignoresSafeArea()
            VStack {
                HStack { BackButton(action: back); Spacer() }.padding()
                ScrollView {
                    LazyVGrid(columns: [GridItem(), GridItem(), GridItem()], spacing: 25) {
                        ForEach(animals, id: \.0) { a in
                            Text(a.0)
                                .font(.system(size: 100))
                                .frame(width: 180, height: 180)
                                .background(.white.opacity(0.7))
                                .clipShape(Circle())
                                .scaleEffect(wiggle == a.0 ? 1.3 : 1)
                                .rotationEffect(.degrees(wiggle == a.0 ? 15 : 0))
                                .onTapGesture {
                                    Voice.shared.say(a.1)
                                    withAnimation(.spring(response: 0.3, dampingFraction: 0.3)) { wiggle = a.0 }
                                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                                        withAnimation(.spring()) { if wiggle == a.0 { wiggle = nil } }
                                    }
                                }
                        }
                    }.padding()
                }
            }
        }
    }
}

// MARK: - Find the color
struct ColorGame: View {
    var back: () -> Void
    let options: [(Color, String)] = [(.red, "red"), (.blue, "blue"), (.green, "green"),
                                      (.yellow, "yellow"), (.orange, "orange"), (.purple, "purple")]
    @State private var choices: [Int] = []
    @State private var target = 0
    @State private var stars = 0
    @State private var party = false
    @State private var shake = -1

    var body: some View {
        ZStack {
            LinearGradient(colors: [.purple.opacity(0.5), .indigo], startPoint: .top, endPoint: .bottom).ignoresSafeArea()
            VStack(spacing: 40) {
                HStack {
                    BackButton(action: back); Spacer()
                    Text(String(repeating: "⭐️", count: min(stars, 10))).font(.system(size: 36))
                }.padding()
                Button { ask() } label: {
                    Text("🔊 \(options[target].1.uppercased())")
                        .font(.system(size: 50, weight: .heavy, design: .rounded))
                        .foregroundColor(.white)
                        .padding(25).background(options[target].0.opacity(0.0)).background(.black.opacity(0.25))
                        .clipShape(Capsule())
                }
                HStack(spacing: 30) {
                    ForEach(choices, id: \.self) { i in
                        Circle().fill(options[i].0.gradient)
                            .frame(width: 190, height: 190)
                            .shadow(radius: 8)
                            .offset(x: shake == i ? 15 : 0)
                            .onTapGesture { tapped(i) }
                    }
                }
                Spacer()
            }
            if party {
                Text("🎉🌟🎉").font(.system(size: 160)).transition(.scale)
            }
        }
        .onAppear { newRound() }
    }

    func ask() { Voice.shared.say("Can you find \(options[target].1)?") }

    func newRound() {
        let picks = Array((0..<options.count).shuffled().prefix(3))
        choices = picks
        target = picks.randomElement()!
        ask()
    }

    func tapped(_ i: Int) {
        if i == target {
            stars += 1
            Voice.shared.say(["Yay! You did it!", "Great job!", "Super smart!", "That's right!"].randomElement()! + " \(options[i].1)!")
            withAnimation(.spring()) { party = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) {
                withAnimation { party = false }
                newRound()
            }
        } else {
            Voice.shared.say("That's \(options[i].1). Try again!")
            withAnimation(.default.repeatCount(3, autoreverses: true).speed(4)) { shake = i }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { shake = -1 }
        }
    }
}

// MARK: - Finger paint
struct Stroke { var points: [CGPoint]; var color: Color }

struct PaintGame: View {
    var back: () -> Void
    @State private var strokes: [Stroke] = []
    @State private var color: Color = .red
    let palette: [(Color, String)] = [(.red, "red"), (.orange, "orange"), (.yellow, "yellow"),
                                      (.green, "green"), (.blue, "blue"), (.purple, "purple"),
                                      (.pink, "pink"), (.brown, "brown"), (.black, "black")]
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                BackButton(action: back)
                Spacer()
                Button { strokes = []; Voice.shared.say("All clean! Paint again!") } label: {
                    Text("🧽").font(.system(size: 50))
                }
            }.padding().background(Color.teal)
            Canvas { ctx, _ in
                for s in strokes {
                    var p = Path()
                    p.addLines(s.points)
                    ctx.stroke(p, with: .color(s.color), style: StrokeStyle(lineWidth: 28, lineCap: .round, lineJoin: .round))
                }
            }
            .background(Color.white)
            .gesture(DragGesture(minimumDistance: 0).onChanged { v in
                if v.translation == .zero || strokes.isEmpty {
                    strokes.append(Stroke(points: [v.location], color: color))
                } else {
                    strokes[strokes.count - 1].points.append(v.location)
                }
            }.onEnded { _ in strokes.append(Stroke(points: [], color: color)) })
            HStack(spacing: 14) {
                ForEach(palette, id: \.1) { c in
                    Circle().fill(c.0).frame(width: 70, height: 70)
                        .overlay(Circle().stroke(.white, lineWidth: color == c.0 ? 8 : 0))
                        .shadow(radius: 4)
                        .onTapGesture { color = c.0; Voice.shared.say(c.1) }
                }
            }.padding().frame(maxWidth: .infinity).background(Color.teal)
        }
    }
}
