import sharp from "sharp";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, meshopt, simplify } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
for (const level of ["studio", "compact"]) {
  const model = await io.read("render/studio.glb");
  await model.transform(weld());
  if (level === "compact")
    await model.transform(
      simplify({ simplifier: MeshoptSimplifier, ratio: 0.32, error: 0.0025 }),
    );
  await model.transform(
    meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 16 }),
  );
  await io.write("public/studio/" + level + ".glb", model);
}
for (const time of ["night", "day"]) {
  const src = "render/" + time;
  if (!existsSync(src + ".png")) continue;
  for (const [suffix, width, quality] of [
    ["", 2700, 92],
    ["-small", 1440, 86],
  ]) {
    await sharp(src + ".png")
      .resize(width)
      .webp({ quality })
      .toFile("public/studio/" + time + suffix + ".webp");
  }
  if (time === "night")
    await sharp(src + ".png")
      .extract({ left: 164, top: 257, width: 2672, height: 1403 })
      .resize(1200, 630)
      .jpeg({ quality: 91 })
      .toFile("public/art/share.jpg");
  if (existsSync(src + "-back.png")) {
    const bin = "render/package/bin/win/x64_sse/basisu.exe";
    execFileSync(existsSync(bin) ? bin : "basisu", [
      "-ktx2",
      "-q",
      "155",
      "-comp_level",
      "1",
      "-mipmap",
      "-output_file",
      "public/studio/" + time + ".ktx2",
      src + "-back.png",
    ]);
  }
}
