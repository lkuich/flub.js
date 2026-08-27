import type { PresetConfig } from "shaders/js";

// Pixel Party 1 — Shaders preset c338be23-708d-4a80-a819-e54f73e80a6e.
export const pixelPartyPreset = {
  components: [
    {
      type: "RadialGradient",
      id: "idmsw11cv7tgyiadwqf",
      props: {
        center: { x: 0, y: 0.5 },
        stops: [
          { color: "#ffffff", position: 0.0053 },
          { color: "#e0e0e0", position: 1 },
        ],
      },
    },
    {
      type: "ParticleField",
      id: "idmsw0vohlwb0sfocsa",
      props: {
        count: 40000,
        cursorRadius: 0.05,
        cursorStrength: 0,
        depth: 2,
        depthShading: 1,
        offsetX: -0.13,
        offsetY: -0.18,
        particleShape: "square",
        particleSize: 0.3,
        rotationX: 51,
        rotationY: 42,
        rotationZ: 94,
        wobble: 0,
        zoom: 2.27,
      },
      children: [
        {
          type: "Checkerboard",
          id: "idmsw0v6kh13d7kb5af",
          props: {
            cells: 5,
            colorA: "#ababab",
            softness: {
              mode: "ping-pong",
              type: "auto-animate",
              speed: 1,
              outputMax: 1,
              outputMin: 0,
            },
          },
        },
        {
          type: "SineWave",
          id: "idmsw0z68gu717wgair",
          props: {
            amplitude: 0.2,
            angle: 145,
            color: "#b5b5b5",
            frequency: 0.9,
            softness: 0.5,
            thickness: 0.1,
            visible: true,
          },
        },
      ],
    },
    {
      type: "GradientMap",
      id: "idmsw119h7gnwcdi7qg",
      props: { palette: "fire" },
    },
    {
      type: "Glitch",
      id: "idmsw1205qrvxksubji",
    },
  ],
} satisfies PresetConfig;
