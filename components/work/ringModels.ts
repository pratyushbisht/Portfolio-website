import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Material,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Shape,
  SphereGeometry,
  TorusGeometry,
  type MeshStandardMaterialParameters,
} from "three";
import type { RingModel } from "@/lib/projects";

type Draw = (x: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTexture(w: number, h: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!, w, h);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The five objects. `detail` < 1 uses fewer curve segments (phones). */
export function createModels(detail: number, fontFamily: string): Record<RingModel, () => Group> {
  const seg = (n: number) => Math.max(8, Math.round(n * detail));

  const mat = (color: string, roughness = 0.5, metalness = 0, more: MeshStandardMaterialParameters = {}) =>
    new MeshStandardMaterial({ color, roughness, metalness, ...more });

  const mesh = (geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  /** Rounded box: rounded rectangle extruded with a small bevel. */
  const rounded = (w: number, h: number, d: number, r: number, bevel = 0.03) => {
    const s = new Shape();
    const x = w / 2 - bevel;
    const y = h / 2 - bevel;
    const q = Math.max(0.01, r - bevel);
    s.moveTo(-x + q, -y);
    s.lineTo(x - q, -y);
    s.quadraticCurveTo(x, -y, x, -y + q);
    s.lineTo(x, y - q);
    s.quadraticCurveTo(x, y, x - q, y);
    s.lineTo(-x + q, y);
    s.quadraticCurveTo(-x, y, -x, y - q);
    s.lineTo(-x, -y + q);
    s.quadraticCurveTo(-x, -y, -x + q, -y);
    const g = new ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - 2 * bevel),
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: detail < 1 ? 2 : 4,
      curveSegments: detail < 1 ? 5 : 10,
    });
    g.translate(0, 0, -(d - 2 * bevel) / 2);
    return g;
  };

  /** A lit screen showing a drawn texture. */
  const screen = (w: number, h: number, draw: Draw) => {
    const map = canvasTexture(w, h, draw);
    return new MeshStandardMaterial({
      map,
      emissive: "#fff",
      emissiveMap: map,
      color: "#8d8d8d",
      emissiveIntensity: 0.42,
      envMapIntensity: 0.25,
      roughness: 0.5,
    });
  };

  const font = (x: CanvasRenderingContext2D, size: number, weight = 600) => {
    x.font = `${weight} ${size}px ${fontFamily}`;
  };
  const pill = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number, c: string) => {
    x.fillStyle = c;
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    x.fill();
  };
  const heart = (x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(cx, cy + s * 0.8);
    x.bezierCurveTo(cx - s * 1.5, cy - s * 0.2, cx - s * 0.7, cy - s * 1.1, cx, cy - s * 0.35);
    x.bezierCurveTo(cx + s * 0.7, cy - s * 1.1, cx + s * 1.5, cy - s * 0.2, cx, cy + s * 0.8);
    x.fill();
  };

  const watch = () => {
    const g = new Group();
    const strap = mat("#22252c", 0.75);
    const inner = mesh(new CylinderGeometry(0.74, 0.74, 0.5, seg(64), 1, true), mat("#2d323d", 0.8, 0, { side: DoubleSide }), 0, 0.8, 0);
    const outer = mesh(new CylinderGeometry(0.79, 0.79, 0.5, seg(64), 1, true), strap, 0, 0.8, 0);
    inner.rotation.z = outer.rotation.z = Math.PI / 2;
    g.add(inner, outer);
    for (const side of [-0.25, 0.25]) {
      const edge = mesh(new TorusGeometry(0.765, 0.026, 10, seg(64)), strap, side, 0.8, 0);
      edge.rotation.y = Math.PI / 2;
      g.add(edge);
    }
    const crown = mesh(new CylinderGeometry(0.06, 0.06, 0.08, seg(20)), mat("#9aa3b2", 0.3, 0.9), 0.53, 0.84, 0.8);
    crown.rotation.z = Math.PI / 2;
    g.add(mesh(rounded(0.98, 1.06, 0.3, 0.26, 0.06), mat("#14161a", 0.28, 0.7), 0, 0.84, 0.8), crown);
    const face = screen(380, 420, (x, w, h) => {
      x.fillStyle = "#05070b";
      x.fillRect(0, 0, w, h);
      x.textAlign = "center";
      x.lineWidth = 20;
      x.lineCap = "round";
      x.strokeStyle = "#26324a";
      x.beginPath();
      x.arc(190, 205, 150, 0, 7);
      x.stroke();
      x.strokeStyle = "#6ea8fe";
      x.beginPath();
      x.arc(190, 205, 150, -1.57, 2.6);
      x.stroke();
      x.fillStyle = "#fff";
      font(x, 130);
      x.fillText("8", 190, 235);
      font(x, 34, 500);
      x.fillStyle = "#b9c6dc";
      x.fillText("reps", 190, 285);
      x.fillStyle = "#3ddc97";
      font(x, 30);
      x.fillText("Good form", 190, 404);
    });
    g.add(mesh(new PlaneGeometry(0.76, 0.84), face, 0, 0.84, 0.957));
    g.scale.setScalar(1.12);
    return g;
  };

  const box = () => {
    const g = new Group();
    const side = (label: boolean) =>
      canvasTexture(640, 560, (x, w, h) => {
        x.fillStyle = "#c79a63";
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          x.fillStyle = i % 2 ? "rgba(90,55,20,.07)" : "rgba(255,225,170,.07)";
          x.fillRect(Math.random() * w, Math.random() * h, 60, 1.5);
        }
        x.fillStyle = "#e6d2a8";
        x.fillRect(260, 0, 120, 130);
        if (!label) return;
        pill(x, 70, 175, 500, 320, 14, "#fff");
        x.fillStyle = "#0b3d91";
        x.fillRect(70, 175, 500, 70);
        x.fillStyle = "#fff";
        font(x, 36);
        x.fillText("Favorite Items", 100, 222);
        ["Boxes", "Tape", "Labels"].forEach((name, i) => {
          const y = 292 + i * 70;
          heart(x, 118, y, 17, "#e5243b");
          x.fillStyle = "#1b1f27";
          font(x, 30, 500);
          x.fillText(name, 155, y + 10);
          pill(x, 425, y - 24, 118, 46, 23, "#0b3d91");
          x.fillStyle = "#fff";
          font(x, 24);
          x.fillText("Add", 461, y + 8);
        });
      });
    const top = canvasTexture(512, 512, (x, w, h) => {
      x.fillStyle = "#d2a66e";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#e8d6ae";
      x.fillRect(208, 0, 96, h);
      x.fillStyle = "#8a6336";
      x.fillRect(254, 0, 4, h);
    });
    const card = (map: CanvasTexture) => mat("#fff", 0.85, 0, { map });
    const plain = card(side(false));
    g.add(mesh(new BoxGeometry(1.75, 1.5, 1.55), [plain, plain, card(top), plain, card(side(true)), plain], 0, 0.75, 0));
    return g;
  };

  const phone = () => {
    const g = new Group();
    const p = new Group();
    p.add(mesh(rounded(1.12, 2.24, 0.15, 0.19, 0.04), mat("#1b1d22", 0.25, 0.8)));
    const chat = screen(500, 1050, (x, w, h) => {
      x.fillStyle = "#0d1512";
      x.fillRect(0, 0, w, h);
      x.fillStyle = "#17463a";
      x.fillRect(0, 0, w, 150);
      x.fillStyle = "#ffd966";
      x.beginPath();
      x.arc(70, 96, 30, 0, 7);
      x.fill();
      x.fillStyle = "#fff";
      font(x, 34);
      x.fillText("Spring break trip", 118, 107);
      const bubble = (y: number, width: number, text: string, mine = false) => {
        const left = mine ? w - width - 24 : 24;
        pill(x, left, y, width, 66, 20, mine ? "#1f6b52" : "#26332e");
        x.fillStyle = "#fff";
        font(x, 26, 500);
        x.fillText(text, left + 22, y + 42);
      };
      bubble(180, 300, "Beach or city?");
      bubble(262, 250, "Beach!", true);
      bubble(344, 330, "Who books the stay?");
      pill(x, 24, 440, 452, 400, 28, "#f5f2e8");
      x.fillStyle = "#12241d";
      font(x, 34);
      x.fillText("The plan so far", 56, 500);
      const rows = [
        ["Destination", "Decided", "#3ddc97"],
        ["Dates", "Voting", "#ffd966"],
        ["Stay", "Claimed", "#6ea8fe"],
        ["Budget", "Pending", "#ffb8a8"],
      ];
      rows.forEach(([name, state, color], i) => {
        const y = 560 + i * 68;
        x.fillStyle = "#24352e";
        font(x, 27, 500);
        x.fillText(name, 56, y);
        pill(x, 300, y - 32, 146, 46, 23, color);
        x.fillStyle = "#10201a";
        font(x, 23);
        x.textAlign = "center";
        x.fillText(state, 373, y);
        x.textAlign = "left";
      });
      bubble(870, 330, "This is so much easier", true);
      pill(x, 24, 964, 452, 58, 29, "#26332e");
    });
    p.add(mesh(new PlaneGeometry(1, 2.1), chat, 0, 0, 0.0755));
    p.position.set(0, 1.15, 0);
    p.rotation.x = -0.1;
    g.add(p, mesh(rounded(0.7, 0.12, 0.6, 0.05), mat("#e8e8ec", 0.4), 0, 0.06, -0.05));
    return g;
  };

  const robot = () => {
    const g = new Group();
    const white = mat("#f3f4f6", 0.32);
    const black = mat("#1b1d22", 0.6);
    g.add(
      mesh(rounded(1.7, 0.62, 1.16, 0.2, 0.09), white, 0, 0.92, 0),
      mesh(rounded(1.6, 0.3, 1.08, 0.1, 0.05), black, 0, 0.53, 0),
      mesh(rounded(1.5, 0.1, 1, 0.05, 0.04), white, 0, 1.27, 0),
    );
    const tyre = mat("#23262d", 0.9);
    const hub = mat("#b9d45a", 0.5);
    for (const x of [-0.58, 0, 0.58]) {
      for (const z of [-0.52, 0.52]) {
        const a = mesh(new CylinderGeometry(0.25, 0.25, 0.2, seg(32)), tyre, x, 0.25, z);
        const b = mesh(new CylinderGeometry(0.12, 0.12, 0.215, seg(24)), hub, x, 0.25, z);
        a.rotation.x = b.rotation.x = Math.PI / 2;
        g.add(a, b);
      }
    }
    g.add(mesh(new CylinderGeometry(0.013, 0.013, 1.15, 8), black, -0.7, 1.8, -0.35));
    const flag = new Shape();
    flag.moveTo(0, 0);
    flag.lineTo(0.42, -0.14);
    flag.lineTo(0, -0.3);
    g.add(mesh(new ExtrudeGeometry(flag, { depth: 0.02, bevelEnabled: false }), mat("#ff5a1f", 0.6), -0.7, 2.36, -0.36));
    g.add(
      mesh(
        new BoxGeometry(1.5, 0.05, 0.02),
        new MeshStandardMaterial({ color: "#ffb000", emissive: "#ff9a00", emissiveIntensity: 2.6 }),
        0,
        0.69,
        0.585,
      ),
    );
    const warning = canvasTexture(660, 180, (x) => {
      pill(x, 0, 0, 660, 180, 40, "#14161b");
      x.fillStyle = "#ffb000";
      x.beginPath();
      x.moveTo(90, 34);
      x.lineTo(150, 144);
      x.lineTo(30, 144);
      x.fill();
      x.fillStyle = "#14161b";
      font(x, 72);
      x.fillText("!", 77, 132);
      x.fillStyle = "#fff";
      font(x, 46);
      x.fillText("Storm warning", 185, 84);
      font(x, 36, 500);
      x.fillStyle = "#ffcf6b";
      x.fillText("Thunderstorm at 8 pm", 185, 136);
    });
    g.add(
      mesh(new PlaneGeometry(1.1, 0.3), new MeshStandardMaterial({ transparent: true, roughness: 0.5, map: warning }), 0, 0.94, 0.592),
    );
    g.scale.setScalar(1.05);
    return g;
  };

  const kiosk = () => {
    const g = new Group();
    const dark = mat("#1d1f26", 0.35, 0.6);
    g.add(mesh(rounded(1, 0.09, 0.8, 0.04, 0.03), dark, 0, 0.05, 0), mesh(rounded(0.26, 1.15, 0.14, 0.05, 0.03), dark, 0, 0.62, -0.1));
    const head = new Group();
    const locked = screen(500, 680, (x, w) => {
      x.fillStyle = "#efe9f8";
      x.fillRect(0, 0, w, 680);
      pill(x, 40, 60, 420, 560, 34, "#fff");
      x.strokeStyle = "#1b1726";
      x.lineWidth = 16;
      x.lineCap = "round";
      x.beginPath();
      x.arc(250, 185, 46, 3.14, 0);
      x.stroke();
      pill(x, 178, 185, 144, 120, 26, "#1b1726");
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(225, 232, 9, 0, 7);
      x.arc(275, 232, 9, 0, 7);
      x.fill();
      x.strokeStyle = "#fff";
      x.lineWidth = 9;
      x.beginPath();
      x.arc(250, 246, 24, 0.4, 2.74);
      x.stroke();
      x.textAlign = "center";
      x.fillStyle = "#1b1726";
      font(x, 36);
      x.fillText("Screen locked", 250, 372);
      font(x, 25, 500);
      x.fillStyle = "#5a5170";
      x.fillText("Step back to keep", 250, 418);
      x.fillText("ordering your boba", 250, 450);
      pill(x, 150, 492, 200, 78, 39, "#43285a");
      x.fillStyle = "#fff";
      font(x, 34);
      x.fillText("40 secs", 250, 543);
    });
    head.add(mesh(rounded(1.14, 1.5, 0.14, 0.09, 0.04), mat("#f0f1f5", 0.3, 0.1)), mesh(new PlaneGeometry(1, 1.36), locked, 0, 0, 0.0705));
    head.position.set(0, 1.68, 0.05);
    head.rotation.x = -0.16;
    g.add(head);

    const cup = new Group();
    cup.add(
      mesh(new CylinderGeometry(0.15, 0.115, 0.36, seg(32)), mat("#d9a877", 0.25), 0, 0.18, 0),
      mesh(new CylinderGeometry(0.158, 0.158, 0.03, seg(32)), mat("#fff", 0.4), 0, 0.37, 0),
    );
    const straw = mesh(new CylinderGeometry(0.022, 0.022, 0.46, 12), mat("#ff5b8a", 0.5), 0.03, 0.5, 0);
    straw.rotation.z = -0.14;
    cup.add(straw);
    const pearl = new SphereGeometry(0.026, seg(12), seg(12));
    const pearlMat = mat("#2a1512", 0.3);
    for (let i = 0; i < 14; i++) {
      cup.add(mesh(pearl, pearlMat, Math.cos(i * 2.4) * 0.115, 0.04 + (i % 3) * 0.04, Math.sin(i * 2.4) * 0.115));
    }
    cup.position.set(0.72, 0, 0.3);
    g.add(cup);
    return g;
  };

  return { watch, box, phone, robot, kiosk };
}
