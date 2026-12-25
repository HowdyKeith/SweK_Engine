// WebGLEngine/vpx/townScript.mjs -- 2026-12-24 -- WHAT THE TOWN'S PINBALL TABLE DOES, in the VBScript Visual Pinball runs: tableScript(plan) gives the text that goes into the table (vpx/townTable.mjs).
//
// Three parts: the game (three balls, the houses, the fountain), the fly, and the table's test of itself (the T key). Written here from the script commands Visual Pinball documents; no other table's script
// is in it, and it uses none of the common script files (core.vbs, controller.vbs), so the table needs nothing beside it.
// THE FLY jumps by the line `Drive`: equations 3 to 7 of Ache et al. 2019 with their numbers as printed, which the gate holds against brain/flyGfLoomModel.mjs. That it gets used to a thing, the level at
// which it jumps and the 45 thousandths of a second its legs need are mine; together they let it get away from a ball that rolls and not from one a flipper has sent.
// THE TEST shoots a ball at each target from eight sides at three speeds and watches it: was it felt, how deep was it then, how fast did it come off, did it
// stay on the table. Then one ball rolls at the fly and one is shot at it, the plunger sends one into town, and one is left alone until it finds the drain.
"use strict";
import { brainScript } from "./townBrainScript.mjs";

export const SPEEDS = Object.freeze([8, 25, 50]), SIDES = 8, SHOTS = 3 * SIDES * SPEEDS.length + 4, DEEPEST = 10, PUSH = 45, JUMPS = 1.15, USED_TO = 1.4, REPORT = "swek-town-table-test.txt", ASK = "swek-town-table-test-now.txt";
const n1 = (v) => String(Math.round(v * 10) / 10), list = (dots) => dots.map(([x, y]) => `${n1(x)}, ${n1(y)}`).join(", ");
const middle = (dots) => [0, 1].map((k) => (Math.min(...dots.map((d) => d[k])) + Math.max(...dots.map((d) => d[k]))) / 2);

export function tableScript({ ada, bo, fountain, flowers, signs, brain }) {
    const targets = [ada, bo, fountain], known = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:!?-'%+";
    return `' SweK Town Table. This script is written by vpx/townScript.mjs in the SweK Engine: change it there.
Option Explicit
Randomize

' ================================================================ where things stand
Dim Edges(2), MidX(2), MidY(2), FlowerX, FlowerY
${targets.map((t, i) => { const [x, y] = middle(t); return `Edges(${i}) = Array(${list(t)})\nMidX(${i}) = ${n1(x)}\nMidY(${i}) = ${n1(y)}`; }).join("\n")}
FlowerX = Array(${flowers.map((f) => f.x).join(", ")})
FlowerY = Array(${flowers.map((f) => f.y).join(", ")})
Const Pi = 3.14159265358979

' ================================================================ the sign: two rows of ${signs.length / 2} letters, each a small plate whose picture is its letter
Const LettersWide = ${signs.length / 2}
Const Known = "${known}"
Dim Plate(${signs.length - 1}), Shown(${signs.length - 1})
${signs.map((s, i) => `Set Plate(${i}) = ${s}`).join("\n")}

Sub Say(row, words)
    Dim t, i, c, n
    t = UCase(words)
    If Len(t) > LettersWide Then
        t = Left(t, LettersWide)
    End If
    t = Space((LettersWide - Len(t)) \\ 2) & t & Space(LettersWide)
    For i = 1 To LettersWide
        c = Mid(t, i, 1)
        If InStr(Known, c) = 0 Then
            c = " "
        End If
        n = row * LettersWide + i - 1
        If Shown(n) <> c Then
            Plate(n).Image = "a" & Asc(c)
            Shown(n) = c
        End If
    Next
End Sub

' ================================================================ the game
Dim Score, BallsLeft, Playing, Testing, Which, LastHit(2)
Score = 0
BallsLeft = 0
Playing = False
Testing = False
Which = 0
LastHit(0) = -1000
LastHit(1) = -1000
LastHit(2) = -1000

' An empty file of this name asks the table to test itself and close. It is written into straight away, so that it asks only once.
Sub Table1_Init()
    Dim fso, f, n
    Idle
    n = -1
    On Error Resume Next
    Set fso = CreateObject("Scripting.FileSystemObject")
    n = fso.GetFile(UserDirectory & "${ASK}").Size
    If n = 0 Then
        Set f = fso.CreateTextFile(UserDirectory & "${ASK}", True)
        f.WriteLine "seen"
        f.Close
        Alone = True
        StartChecks
    End If
    On Error Goto 0
End Sub

Sub Idle()
    Say 0, "SWEK TOWN TABLE"
    Say 1, "PRESS 1 TO PLAY"
    Which = 0
    Sleep.Interval = 3000
    Sleep.Enabled = True
End Sub

Sub Sleep_Timer()
    Which = (Which + 1) Mod 3
    If Which = 0 Then
        Say 1, "PRESS 1 TO PLAY"
    ElseIf Which = 1 Then
        Say 1, "B: BRAIN PLAYS"
    Else
        Say 1, "T: TEST ITSELF"
    End If
End Sub

Sub Show(words)
    Say 0, words
    Say 1, CStr(Score)
End Sub

Sub Win(points, words)
    Score = Score + points
    Show words
End Sub

Sub NewGame()
    If Playing Or Testing Then
        Exit Sub
    End If
    Sleep.Enabled = False
    Score = 0
    BallsLeft = 3
    Playing = True
    Dark
    NewBall
End Sub

Sub NewBall()
    Serve Plunger.CreateBall
    If Brains Then
        Show "BRAIN: BALL " & (4 - BallsLeft)
    Else
        Show "BALL " & (4 - BallsLeft) & " OF 3"
    End If
End Sub

Sub Rest_Timer()
    Rest.Enabled = False
    NewBall
End Sub

Sub Drain_Hit()
    Drain.DestroyBall
    If Testing Then
        If Swept > 0 Then
            Exit Sub
        End If
        If Target = 5 Then
            Gone = True
            Tell "the drain", True, "the ball found it in " & Tenth((GameTime - ShotAt) / 1000) & " seconds"
            NextShot
        Else
            Set B = Plunger.CreateBall
        End If
        Exit Sub
    End If
    If Not Playing Then
        Exit Sub
    End If
    BallIn = False
    PlaySound "drain"
    BallsLeft = BallsLeft - 1
    If BallsLeft > 0 Then
        Show "BALL LOST"
        Rest.Enabled = True
    Else
        Show "GAME OVER"
        Playing = False
        Which = 2
        Sleep.Interval = 4000
        Sleep.Enabled = True
    End If
End Sub

Sub Dark()
    AdaLight.State = 0
    BoLight.State = 0
End Sub

' One knock can touch a house in several places at once: it counts once.
Function Again(i)
    Again = (GameTime - LastHit(i) < 200)
    LastHit(i) = GameTime
End Function

Sub AdaWall_Hit()
    If Testing Then
        Felt 0
        Exit Sub
    End If
    If Again(0) Then
        Exit Sub
    End If
    PlaySound "knock"
    AdaLight.State = 1
    Win 100, "ADA: MY WINDOWS!"
End Sub

Sub BoWall_Hit()
    If Testing Then
        Felt 1
        Exit Sub
    End If
    If Again(1) Then
        Exit Sub
    End If
    PlaySound "knock"
    BoLight.State = 1
    Win 100, "BO: WHO IS THAT?"
End Sub

Sub Fountain_Hit()
    SplashAt = GameTime
    Splashes.Enabled = True
    If Testing Then
        Felt 2
        Exit Sub
    End If
    PlaySound "splash"
    If AdaLight.State = 1 And BoLight.State = 1 Then
        Dark
        Win 1000, "BOTH HOMES LIT!"
    Else
        Win 50, "SPLASH!"
    End If
End Sub

Dim SplashAt
SplashAt = 0
Sub Splashes_Timer()
    Dim k
    k = (GameTime - SplashAt) / 420
    If k >= 1 Then
        Splashes.Enabled = False
        Splash.Visible = False
        FountainLight.State = 0
    Else
        Splash.Z = 46 * Sin(Pi * k) - 14
        Splash.Visible = True
        FountainLight.State = 1
    End If
End Sub

Sub Table1_KeyDown(ByVal keycode)
    If keycode = LeftFlipperKey Then
        LeftFlipper.RotateToEnd
        PlaySound "flip"
    End If
    If keycode = RightFlipperKey Then
        RightFlipper.RotateToEnd
        PlaySound "flip"
    End If
    If keycode = PlungerKey Then
        Plunger.PullBack
    End If
    If keycode = LeftTiltKey Then
        Nudge 90, 3
    End If
    If keycode = RightTiltKey Then
        Nudge 270, 3
    End If
    If keycode = CenterTiltKey Then
        Nudge 0, 3
    End If
    If keycode = StartGameKey Then
        NewGame
    End If
    If keycode = 20 Then
        StartChecks
    End If
    If keycode = 48 Then
        If Brains Then
            BrainOff
        Else
            BrainOn
        End If
    End If
End Sub

Sub Table1_KeyUp(ByVal keycode)
    If keycode = LeftFlipperKey Then
        LeftFlipper.RotateToStart
    End If
    If keycode = RightFlipperKey Then
        RightFlipper.RotateToStart
    End If
    If keycode = PlungerKey Then
        Plunger.Fire
        PlaySound "plunger"
    End If
End Sub

' ================================================================ the fly
' How strongly its Giant Fiber, the neuron that makes a real fly jump, is driven by something "theta" degrees across and growing by "grows" degrees a second:
' Ache et al. 2019, Current Biology 29, equations 3 to 7, in thousandths of a volt.
Function Drive(theta, grows)
    Drive = 1.45 * 1.7 * Exp(-((Log(theta) - Log(42)) ^ 2) / (2 * 0.52 ^ 2)) + 1.62 * 0.0002567 * grows + 2.27 * (-0.53 + 0.59 / (1 + Exp((theta - 66) / 11))) - 0.52 * Exp(-((theta - 26) ^ 2) / (2 * 7.8 ^ 2))
End Function

Dim FlyX, FlyY, FlyZ, FlyDoes, FlyAt, FlyOn, FromX, FromY, ToX, ToY, FlyMs, Seen, UsedTo, LastTick, Caught
FlyOn = 0
FlyX = FlowerX(0)
FlyY = FlowerY(0)
FlyZ = 0
FlyDoes = "sits"
FlyAt = 0
FlyMs = 1
Seen = -1
UsedTo = 0
LastTick = 0
Caught = 0

Sub Leap(bx, by)
    Dim i, k, best, far, d
    best = -1
    far = -1
    For i = 0 To 20
        k = Int(Rnd * ${flowers.length})
        d = Sqr((FlowerX(k) - bx) ^ 2 + (FlowerY(k) - by) ^ 2)
        If k <> FlyOn And d > far And (best < 0 Or i < 5) Then
            best = k
            far = d
        End If
    Next
    FromX = FlyX
    FromY = FlyY
    FlyOn = best
    ToX = FlowerX(best)
    ToY = FlowerY(best)
    FlyMs = 260 + 1.3 * Sqr((ToX - FromX) ^ 2 + (ToY - FromY) ^ 2)
    FlyDoes = "pushes"
    FlyAt = GameTime
End Sub

Sub Turn(dx, dy)
    Dim a
    If Abs(dx) < 0.001 Then
        a = 90 * Sgn(dy)
    Else
        a = Atn(dy / dx) * 180 / Pi
        If dx < 0 Then
            a = a + 180
        End If
    End If
    Fly.ObjRotZ = a
    FlyUp.ObjRotZ = a
End Sub

Sub Sprites_Timer()
    Dim balls, i, d, near, n, theta, grows, v, k, dt
    dt = (GameTime - LastTick) / 1000
    If dt <= 0 Then
        Exit Sub
    End If
    LastTick = GameTime
    balls = GetBalls
    near = 100000
    n = -1
    For i = 0 To UBound(balls)
        d = Sqr((balls(i).X - FlyX) ^ 2 + (balls(i).Y - FlyY) ^ 2 + (balls(i).Z - 25 - FlyZ) ^ 2)
        If d < near Then
            near = d
            n = i
        End If
    Next
    Select Case FlyDoes
    Case "sits"
        If n < 0 Then
            Seen = -1
            Exit Sub
        End If
        If near < 52 Then
            FlyDoes = "caught"
            FlyAt = GameTime
            Caught = Caught + 1
            Fly.RotX = 0
            If Not Testing Then
                PlaySound "catch"
                Win 500, "YOU GOT THE FLY!"
            End If
            Exit Sub
        End If
        theta = 2 * Atn(25 / near) * 180 / Pi
        grows = 0
        If Seen > 0 And theta > Seen Then
            grows = (theta - Seen) / dt
        End If
        v = Drive(theta, grows)
        If Seen < 0 Then
            UsedTo = v
        End If
        Seen = theta
        If v - UsedTo > ${JUMPS} Then
            Leap balls(n).X, balls(n).Y
            If Not Testing Then
                PlaySound "buzz"
            End If
            Exit Sub
        End If
        UsedTo = UsedTo + (v - UsedTo) * (1 - Exp(-dt / ${USED_TO}))
    Case "pushes"
        If near < 52 Then
            FlyDoes = "caught"
            FlyAt = GameTime
            Caught = Caught + 1
            If Not Testing Then
                PlaySound "catch"
                Win 500, "YOU GOT THE FLY!"
            End If
            Exit Sub
        End If
        If GameTime - FlyAt > ${PUSH} Then
            FlyDoes = "flies"
            FlyAt = GameTime
            Turn ToX - FromX, ToY - FromY
            Fly.Visible = False
            FlyUp.Visible = True
        End If
    Case "flies"
        k = (GameTime - FlyAt) / FlyMs
        If k >= 1 Then
            FlyX = ToX
            FlyY = ToY
            FlyZ = 0
            FlyDoes = "sits"
            Seen = -1
            FlyUp.Visible = False
            Fly.Visible = True
        Else
            FlyX = FromX + (ToX - FromX) * k
            FlyY = FromY + (ToY - FromY) * k
            FlyZ = 130 * Sin(Pi * Sqr(k))
        End If
        Fly.X = FlyX
        Fly.Y = FlyY
        FlyUp.X = FlyX
        FlyUp.Y = FlyY
        FlyUp.Z = FlyZ
    Case "caught"
        k = (GameTime - FlyAt) / 900
        If k >= 1 Then
            Fly.Z = 0
            Leap FlyX, FlyY
        Else
            Fly.Z = 24 * Abs(Sin(3 * Pi * k)) * (1 - k)
            Fly.ObjRotZ = 1080 * k
        End If
    End Select
End Sub

${brainScript(brain)}' ================================================================ the table tests itself
Dim Alone, B, Shot, Target, ShotAt, ShotSpeed, ShotFrom, Struck, Deep, High, Low, Back, Good, Told, Before, Swept, Gone
Alone = False
Swept = 0

' A target was knocked. The ball stands where it met it now and has just been turned round, so this is when to see how deep it is and
' how fast it comes off: on a slow computer the clock may tick only when the ball is somewhere else.
Sub Felt(i)
    Dim d
    If i = Target Then
        Struck = True
        d = Depth(Edges(i), B.X, B.Y)
        If d > Deep Then
            Deep = d
        End If
        Leaving
    End If
End Sub

' The fastest it has been going away from the middle of its target.
Sub Leaving()
    Dim away
    away = ((B.X - MidX(Target)) * B.VelX + (B.Y - MidY(Target)) * B.VelY) / Sqr((B.X - MidX(Target)) ^ 2 + (B.Y - MidY(Target)) ^ 2)
    If away > Back Then
        Back = away
    End If
End Sub

' How far a ball's edge is past the outline of a target (0 or less: outside it).
Function Depth(e, x, y)
    Dim i, j, n, ex, ey, k, d, near, within
    n = (UBound(e) + 1) \\ 2
    near = 100000
    within = True
    For i = 0 To n - 1
        j = (i + 1) Mod n
        ex = e(2 * j) - e(2 * i)
        ey = e(2 * j + 1) - e(2 * i + 1)
        k = ((x - e(2 * i)) * ex + (y - e(2 * i + 1)) * ey) / (ex * ex + ey * ey)
        If k < 0 Then
            k = 0
        End If
        If k > 1 Then
            k = 1
        End If
        d = Sqr((x - e(2 * i) - k * ex) ^ 2 + (y - e(2 * i + 1) - k * ey) ^ 2)
        If d < near Then
            near = d
        End If
        If ex * (y - e(2 * i + 1)) - ey * (x - e(2 * i)) < 0 Then
            within = False
        End If
    Next
    If within Then
        Depth = 25 + near
    Else
        Depth = 25 - near
    End If
End Function

Sub StartChecks()
    If Playing Or Testing Then
        Exit Sub
    End If
    If Brains Then
        BrainOff
    End If
    Sleep.Enabled = False
    Testing = True
    Swept = 0
    Good = 0
    Gone = False
    Told = ""
    Shot = -1
    Set B = Plunger.CreateBall
    Say 0, "TESTING"
    Checks.Enabled = True
    NextShot
End Sub

Sub Put(x, y, vx, vy)
    B.X = x
    B.Y = y
    B.Z = 25
    B.VelX = vx
    B.VelY = vy
    B.VelZ = 0
End Sub

Sub NextShot()
    Dim a
    Shot = Shot + 1
    If Shot >= ${SHOTS} Then
        EndChecks
        Exit Sub
    End If
    Struck = False
    Deep = -1000
    High = 0
    Low = 1000
    Back = 0
    If Shot < ${SHOTS - 4} Then
        Target = Shot \\ ${SIDES * SPEEDS.length}
        ShotFrom = (Shot Mod ${SIDES}) * ${360 / SIDES} + 10
        Select Case (Shot \\ ${SIDES}) Mod ${SPEEDS.length}
${SPEEDS.map((v, i) => `        Case ${i}\n            ShotSpeed = ${v}`).join("\n")}
        End Select
        a = ShotFrom * Pi / 180
        Put MidX(Target) + 165 * Cos(a), MidY(Target) + 165 * Sin(a), -ShotSpeed * Cos(a), -ShotSpeed * Sin(a)
    ElseIf Shot < ${SHOTS - 2} Then
        Target = 3
        If Shot = ${SHOTS - 4} Then
            ShotSpeed = 3
        Else
            ShotSpeed = 45
        End If
        Put 80, 1200, 0, 0
    Else
        Target = Shot - ${SHOTS - 6}
        If Target = 4 Then
            Put 894, 1925, 0, 0
            Plunger.PullBack
        Else
            Put 560, 1100, -2, 0
        End If
    End If
    ShotAt = GameTime
    Before = -1
    Say 1, (Shot + 1) & " OF ${SHOTS}"
End Sub

Sub Checks_Timer()
    Dim d, x, y, fine
    If Swept > 0 Then
        If GameTime - Swept > 1500 Then
            Checks.Enabled = False
            Testing = False
            If Alone Then
                QuitPlayer 2
            Else
                Which = 1
                Sleep.Interval = 15000
                Sleep.Enabled = True
            End If
        End If
        Exit Sub
    End If
    x = B.X
    y = B.Y
    If B.Z > High Then
        High = B.Z
    End If
    If B.Z < Low Then
        Low = B.Z
    End If
    If Target = 3 Then
        FlyShot
        Exit Sub
    End If
    If Target > 3 Then
        PlayShot
        Exit Sub
    End If
    d = Depth(Edges(Target), x, y)
    If d > Deep Then
        Deep = d
    End If
    If Struck Then
        Leaving
    End If
    If GameTime - ShotAt > 400 Then
        fine = Struck And Deep <= ${DEEPEST} And Back > 0.3 And High < 60 And Low > 20
        Tell Word(Target = 0, "Ada's house", Word(Target = 1, "Bo's house", "the fountain")), fine, "from " & ShotFrom & " degrees at " & ShotSpeed & ": " & Word(Struck, "felt", "NOT FELT") & ", " & Tenth(Deep) & " deep, came off at " & Tenth(Back) & ", between " & Tenth(Low) & " and " & Tenth(High) & " high"
        NextShot
    End If
End Sub

' The two ends of a ball's life: the plunger sends it round the arch and into town, and when nobody helps it, it finds the drain.
Sub PlayShot()
    If Target = 4 Then
        If Before < 0 And GameTime - ShotAt > 1200 Then
            Before = GameTime
            Plunger.Fire
        End If
        If B.X < 840 And Before > 0 Then
            Tell "the plunger", True, "the ball was in town " & Tenth((GameTime - Before) / 1000) & " seconds after it"
            NextShot
        ElseIf GameTime - ShotAt > 6000 Then
            Tell "the plunger", False, "THE BALL DID NOT GET INTO TOWN, it is at " & CLng(B.X) & ", " & CLng(B.Y)
            NextShot
        End If
    ElseIf GameTime - ShotAt > 40000 Then
        Tell "the drain", False, "THE BALL DID NOT FIND IT IN 40 SECONDS, it is at " & CLng(B.X) & ", " & CLng(B.Y)
        NextShot
    End If
End Sub

' The fly: a ball that rolls down at it is seen coming, one that is shot at it is not.
Sub FlyShot()
    If Before < 0 Then
        If FlyDoes = "sits" And GameTime - ShotAt > 300 Then
            Before = Caught
            If ShotSpeed < 20 Then
                Put FlyX, FlyY - 230, 0, ShotSpeed
            Else
                Put FlyX, FlyY + 210, 0, -ShotSpeed
            End If
            ShotAt = GameTime
            Struck = False
        Else
            Put 80, 1200, 0, 0
        End If
        Exit Sub
    End If
    If FlyDoes = "flies" And Caught = Before Then
        Struck = True
    End If
    If GameTime - ShotAt > 1000 Then
        If ShotSpeed < 20 Then
            Tell "the fly", Struck And Caught = Before, "a ball rolled down at it: " & Word(Caught = Before, Word(Struck, "it flew off", "IT STAYED"), "IT WAS CAUGHT")
        Else
            Tell "the fly", Caught > Before, "a ball shot at it: " & Word(Caught > Before, "caught", "IT GOT AWAY")
        End If
        NextShot
    End If
End Sub

Function Word(yes, a, b)
    If yes Then
        Word = a
    Else
        Word = b
    End If
End Function

Function Tenth(v)
    Tenth = CStr(CLng(v * 10) / 10)
End Function

Sub Tell(what, fine, how)
    If fine Then
        Good = Good + 1
    End If
    Told = Told & Word(fine, "good  ", "WRONG ") & what & ", " & how & vbCrLf
End Sub

Sub EndChecks()
    Dim fso, f
    Swept = GameTime
    If Not Gone Then
        Put 437, 2062, 0, 4
    End If
    Say 0, "TEST: " & Good & " OF ${SHOTS}"
    If Good = ${SHOTS} Then
        Say 1, "ALL GOOD"
    Else
        Say 1, (${SHOTS} - Good) & " WRONG"
    End If
    On Error Resume Next
    Set fso = CreateObject("Scripting.FileSystemObject")
    Set f = fso.CreateTextFile(UserDirectory & "${REPORT}", True)
    f.Write "SweK Town Table, tested by itself in Visual Pinball " & Version & vbCrLf & Good & " of ${SHOTS} good" & vbCrLf & vbCrLf & Told
    f.Close
    On Error Goto 0
End Sub
`;
}
