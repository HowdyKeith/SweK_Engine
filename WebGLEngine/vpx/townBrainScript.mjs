// WebGLEngine/vpx/townBrainScript.mjs -- 2026-12-25 -- THE BRAIN INSIDE THE PINBALL TABLE: brain/townPinball.mjs once more, in the VBScript Visual Pinball runs. Key B lets it play, and B again gives the
// table back.
//
// It is the same 42 cells with the same numbers, worked out in the same order, so that what was learned on the simulated table is what plays on the real one (measured in Visual Pinball itself: in 485 decisions, 21 of them presses, it did each time what this one does). A hundred times
// a second it reads what any table's script may read: the ball, the lamps and the flippers. It serves itself, with a pull it draws by lot, and starts a new game when one is over.
//   brainScript(numbers)      the text; vpx/townScript.mjs puts it into the table, vpx/townTable.mjs gives it its clock, Think
// Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
"use strict";
import { AMONG, ACROSS, SIZES, EACH, TICK, TIRES, RESTS, FAR, COUNT } from "../brain/townPinball.mjs";
import { NEURON_SIDES } from "../brain/gfVisualTopology.mjs";

export const THINK = Object.freeze({ name: "Think", every: TICK });
/** Whole numbers as text the script can take apart again: no line longer than a VBScript may have, and no decimal point, which some countries read as a comma. */
const text = (name, list) => { const rows = []; let row = ""; for (const v of list) { if (row.length > 480) { rows.push(row); row = ""; } row += v + " "; } rows.push(row); return `Dim ${name}Text\n${name}Text = ""\n` + rows.map((r) => `${name}Text = ${name}Text & "${r}"`).join("\n") + `\n${name} = Split(${name}Text, " ")`; };
export function brainScript(numbers) {
    if (numbers.length !== COUNT) throw new Error(`brainScript: ${COUNT} numbers are needed, not ${numbers.length}`); const N = SIZES.out, order = AMONG.map((e, k) => k).sort((a, b) => AMONG[a][0] - AMONG[b][0] || a - b), starts = Array.from({ length: N + 3 }, (_, i) => order.filter((k) => AMONG[k][0] < i).length), at = (k) => numbers[k], among = SIZES.cells, out = among + SIZES.among, across = out + N, base = across + SIZES.across, half = NEURON_SIDES.slice(0, N).map((s) => (s === "R" ? 1 : 0));
    const field = (k) => Array.from({ length: N }, (_, i) => at(i * EACH + k)), M = SIZES.among;
    return `' ================================================================ the brain (key B)
' 42 cells wired like a fruit fly's escape circuit, one half for each flipper: brain/townPinball.mjs in the SweK Engine says what is real in it and how it learned this. The numbers are thousandths.
Dim SpotX, SpotY, SpotW, Sees, RestsAt, OwnLamp, OtherLamp, UpAdds, Turned, LooksOn, OutTo, WireTo, WireBy, WireFrom, Half
${text("SpotX", field(0))}
${text("SpotY", field(1))}
${text("SpotW", field(2))}
${text("Sees", field(3))}
${text("RestsAt", field(4))}
${text("OwnLamp", field(5))}
${text("OtherLamp", field(6))}
${text("UpAdds", field(7))}
${text("Turned", field(8))}
${text("LooksOn", field(9))}
${text("OutTo", Array.from({ length: N }, (_, i) => at(out + i)))}
${text("WireTo", order.map((k) => AMONG[k][1]))}
${text("WireBy", order.map((k) => at(among + k)))}
${text("WireFrom", starts)}
${text("Half", half)}
Dim CX(${N - 1}), CY(${N - 1}), CK(${N - 1}), CSees(${N - 1}), CRest(${N - 1}), COwn(${N - 1}), COther(${N - 1}), CUp(${N - 1}), CTurnX(${N - 1}), CTurnY(${N - 1}), COn(${N - 1}), COut(${N - 1}), CHalf(${N - 1}), WTo(${M - 1}), WBy(${M - 1}), WFrom(${N + 2})
Dim Fires(${N + 1}), Was(${N + 1}), Sum(${N + 1}), Brains, Wired, Down(1), DownAt(1), RestsTill(1), ServeAt, LetGoAt, AgainAt, BrainBall, BallIn
Brains = False
Wired = False
BallIn = False
ServeAt = 0
LetGoAt = 0
AgainAt = 0

Sub WireUp()
    Dim i, w
    For i = 0 To ${N - 1}
        CX(i) = CLng(SpotX(i)) / 1000
        CY(i) = CLng(SpotY(i)) / 1000
        w = Exp(CLng(SpotW(i)) / 1000)
        CK(i) = 0.5 / (w * w)
        CSees(i) = CLng(Sees(i)) / 1000
        CRest(i) = CLng(RestsAt(i)) / 1000
        COwn(i) = CLng(OwnLamp(i)) / 1000
        COther(i) = CLng(OtherLamp(i)) / 1000
        CUp(i) = CLng(UpAdds(i)) / 1000
        CTurnX(i) = Cos(CLng(Turned(i)) / 1000) / 20
        CTurnY(i) = Sin(CLng(Turned(i)) / 1000) / 20
        COn(i) = CLng(LooksOn(i)) / 1000
        COut(i) = CLng(OutTo(i)) / 1000
        CHalf(i) = CLng(Half(i))
    Next
    For i = 0 To ${M - 1}
        WTo(i) = CLng(WireTo(i))
        WBy(i) = CLng(WireBy(i)) / 1000
    Next
    For i = 0 To ${N + 2}
        WFrom(i) = CLng(WireFrom(i))
    Next
    Wired = True
End Sub

Sub BrainOn()
    Dim i
    If Testing Then
        Exit Sub
    End If
    If Not Wired Then
        WireUp
    End If
    For i = 0 To ${N + 1}
        Fires(i) = 0
    Next
    Brains = True
    Down(0) = False
    Down(1) = False
    RestsTill(0) = 0
    RestsTill(1) = 0
    AgainAt = 0
    Think.Enabled = True
    If Playing Then
        Show "THE BRAIN PLAYS"
    Else
        NewGame
    End If
End Sub

Sub BrainOff()
    Brains = False
    Think.Enabled = False
    LeftFlipper.RotateToStart
    RightFlipper.RotateToStart
    If LetGoAt > 0 Then
        Plunger.Fire
        LetGoAt = 0
    End If
    If Playing Then
        Show "YOUR TURN"
    End If
End Sub

' The ball it knows of is the last one made.
Sub Serve(ball)
    Set BrainBall = ball
    BallIn = True
End Sub

' One button: held for two seconds at the most, so that nobody keeps a ball for ever.
Sub Button(i, want)
    If want And Down(i) Then
        If GameTime - DownAt(i) >= ${TIRES} Then
            want = False
            RestsTill(i) = GameTime + ${RESTS}
        End If
    End If
    If GameTime < RestsTill(i) Then
        want = False
    End If
    If want <> Down(i) Then
        Down(i) = want
        DownAt(i) = GameTime
        If want Then
            PlaySound "flip"
            If i = 0 Then
                LeftFlipper.RotateToEnd
            Else
                RightFlipper.RotateToEnd
            End If
        Else
            If i = 0 Then
                LeftFlipper.RotateToStart
            Else
                RightFlipper.RotateToStart
            End If
        End If
    End If
End Sub

Sub Think_Timer()
    If Not Playing Then
        Button 0, False
        Button 1, False
        If AgainAt = 0 Then
            AgainAt = GameTime + 4000
        End If
        If GameTime >= AgainAt Then
            AgainAt = 0
            NewGame
        End If
        Exit Sub
    End If
    AgainAt = 0
    ' a ball that lies before the plunger is sent off after a moment
    If LetGoAt = 0 And BallIn Then
        If BrainBall.X > 860 And BrainBall.Y > 1850 And Abs(BrainBall.VelY) < 0.2 Then
            If ServeAt = 0 Then
                ServeAt = GameTime + 900
            ElseIf GameTime >= ServeAt Then
                ServeAt = 0
                Plunger.PullBack
                LetGoAt = GameTime + 520 + Int(400 * Rnd)
            End If
        Else
            ServeAt = 0
        End If
    End If
    If LetGoAt > 0 And GameTime >= LetGoAt Then
        LetGoAt = 0
        Plunger.Fire
        PlaySound "plunger"
    End If
    Decide
    Button 0, (Fires(${N + 1}) > 0.5)
    Button 1, (Fires(${N}) > 0.5)
End Sub

' One pass of the circuit: what each cell sees, then what the others did a moment ago, then the two Giant Fibers.
Sub Decide()
    Dim i, e, v, q, dx, dy, bx, by, vx, vy, lampA, lampB, upL, upR, f
    If BallIn Then
        bx = BrainBall.X
        by = BrainBall.Y
        vx = BrainBall.VelX
        vy = BrainBall.VelY
    End If
    lampA = AdaLight.State
    lampB = BoLight.State
    upL = (120.5 - Abs(LeftFlipper.CurrentAngle)) / 50.5
    upR = (120.5 - Abs(RightFlipper.CurrentAngle)) / 50.5
    For i = 0 To ${N - 1}
        If CHalf(i) = 1 Then
            v = CRest(i) + COwn(i) * lampB + COther(i) * lampA + CUp(i) * upR
        Else
            v = CRest(i) + COwn(i) * lampA + COther(i) * lampB + CUp(i) * upL
        End If
        If BallIn Then
            dx = bx + COn(i) * vx - CX(i)
            dy = by + COn(i) * vy - CY(i)
            q = (dx * dx + dy * dy) * CK(i)
            If q < ${FAR} Then
                If i < ${N / 2} Then
                    v = v + CSees(i) * Exp(-q) * (vx * CTurnX(i) + vy * CTurnY(i))
                Else
                    v = v + CSees(i) * Exp(-q)
                End If
            End If
        End If
        Sum(i) = v
    Next
    For i = 0 To ${N + 1}
        Was(i) = Fires(i)
    Next
    For i = 0 To ${N + 1}
        f = Was(i)
        If f <> 0 Then
            For e = WFrom(i) To WFrom(i + 1) - 1
                Sum(WTo(e)) = Sum(WTo(e)) + WBy(e) * f
            Next
        End If
    Next
    Sum(${N}) = ${at(base) / 1000}
    Sum(${N + 1}) = ${at(base + 1) / 1000}
    For i = 0 To ${N - 1}
        v = Sum(i)
        If v < 0 Then
            v = 0
        End If
        If v > 1 Then
            v = 1
        End If
        Fires(i) = v
        If CHalf(i) = 1 Then
            Sum(${N}) = Sum(${N}) + COut(i) * v
        Else
            Sum(${N + 1}) = Sum(${N + 1}) + COut(i) * v
        End If
    Next
${ACROSS.map(([f, t], k) => `    Sum(${t}) = Sum(${t}) + ${at(across + k) / 1000} * Was(${f})`).join("\n")}
    For i = ${N} To ${N + 1}
        v = Sum(i)
        If v < 0 Then
            v = 0
        End If
        If v > 1 Then
            v = 1
        End If
        Fires(i) = v
    Next
End Sub

`;
}
