import struct

FILES = [
    r"E:\我的文件\arcaea_7.3.1c\assets\layouts\songselect\DifficultySelector.csb",
    r"E:\我的文件\arcaea_7.3.1c\assets\startup\StartScreen.csb",
    r"E:\我的文件\arcaea_7.3.1c\assets\layouts\results\Results.csb",
    r"E:\我的文件\arcaea_7.3.1c\assets\layouts\multiplayer\MultiplayerInGameLayer.csb",
]


def test_parse(path):
    b = open(path, "rb").read()

    def ti(off):
        vo = off - struct.unpack_from("<i", b, off)[0]
        vs, ts = struct.unpack_from("<HH", b, vo)
        return ts, [struct.unpack_from("<H", b, vo + 4 + 2 * i)[0] for i in range((vs - 4) // 2)]

    def rs(fo):
        so = fo + struct.unpack_from("<I", b, fo)[0]
        ln = struct.unpack_from("<I", b, so)[0]
        return b[so + 4 : so + 4 + ln].decode("utf-8", "replace")

    def rt(fo):
        return fo + struct.unpack_from("<I", b, fo)[0]

    def f32(t, sl, idx, default=0.0):
        return round(struct.unpack_from("<f", b, t + sl[idx])[0], 4) if idx < len(sl) and sl[idx] else default

    def i32(t, sl, idx, default=0):
        return struct.unpack_from("<i", b, t + sl[idx])[0] if idx < len(sl) and sl[idx] else default

    def u8(t, sl, idx, default=0):
        return b[t + sl[idx]] if idx < len(sl) and sl[idx] else default

    def vec2(t, sl, idx, default=(0.0, 0.0)):
        if idx < len(sl) and sl[idx]:
            x, y = struct.unpack_from("<ff", b, t + sl[idx])
            return [round(x, 4), round(y, 4)]
        return list(default)

    def color4(t, sl, idx, default=(255, 255, 255, 255)):
        if idx < len(sl) and sl[idx]:
            # Check order in FlatBuffers Color struct: a, r, g, b vs r, g, b, a!
            c = list(b[t + sl[idx] : t + sl[idx] + 4])
            return c
        return list(default)

    r = struct.unpack_from("<I", b, 0)[0]
    _, rsl = ti(r)
    print("===", path.split("\\")[-1], "===")

    def walk(t, depth=0):
        _, sl = ti(t)
        cn = rs(t + sl[0])
        ow = rt(t + sl[2])
        _, owl = ti(ow)
        op = rt(ow + owl[0])
        _, osl = ti(op)
        w = op if cn == "Node" else rt(op + osl[0])
        _, wsl = ti(w)
        nm = rs(w + wsl[0]) if wsl[0] else ""
        pos = vec2(w, wsl, 7)
        sz = vec2(w, wsl, 11)
        col = color4(w, wsl, 10)
        alpha = u8(w, wsl, 5, 255)
        extra = ""
        if cn == "Text":
            fr = rt(op + osl[1]) if len(osl) > 1 and osl[1] else 0
            fnt = rs(fr + ti(fr)[1][0]) if fr and ti(fr)[1][0] else ""
            fnt_name = rs(op + osl[2]) if len(osl) > 2 and osl[2] else ""
            fsz = i32(op, osl, 3, 20)
            txt = rs(op + osl[4]) if len(osl) > 4 and osl[4] else ""
            oc = color4(op, osl, 12)
            sc = color4(op, osl, 15)
            extra = f"font={fnt or fnt_name!r} size={fsz} text={txt!r} outlineCol={oc} shadowCol={sc}"
        elif cn in ("Sprite", "ImageView"):
            res = rt(op + osl[1]) if len(osl) > 1 and osl[1] else 0
            img = rs(res + ti(res)[1][0]) if res and ti(res)[1][0] else ""
            extra = f"img={img!r}"
        elif cn == "Button":
            res = rt(op + osl[1]) if len(osl) > 1 and osl[1] else 0
            img = rs(res + ti(res)[1][0]) if res and ti(res)[1][0] else ""
            fsz = i32(op, osl, 7, 14)
            txt = rs(op + osl[6]) if len(osl) > 6 and osl[6] else ""
            tcol = color4(op, osl, 8)
            extra = f"normal={img!r} btext={txt!r} bfsz={fsz} tcol={tcol}"
        elif cn == "Panel":
            bcol = color4(op, osl, 4)
            bstart = color4(op, osl, 5)
            bend = color4(op, osl, 6)
            extra = f"bgCol={bcol} start={bstart} end={bend}"
        if extra or depth <= 1:
            print(f"{'  '*depth}{cn} {nm!r} pos={pos} sz={sz} col={col} a={alpha} {extra}")
        if len(sl) > 1 and sl[1]:
            v = rt(t + sl[1])
            for i in range(struct.unpack_from("<I", b, v)[0]):
                walk(rt(v + 4 + 4 * i), depth + 1)

    walk(rt(r + rsl[3]))


for f in FILES:
    test_parse(f)
