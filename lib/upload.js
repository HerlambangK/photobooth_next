import sharp from "sharp";
export async function prepare(buffer) {
  if (buffer.length > 1048576) throw Error();
  const png = sharp(buffer, { limitInputPixels: 1800000 });
  const m = await png.metadata();
  if (
    m.format !== "png" ||
    m.width !== 1200 ||
    m.height !== 1500 ||
    !m.hasAlpha ||
    m.pages > 1
  )
    throw Error();
  const alpha = await png.clone().extractChannel("alpha").raw().toBuffer();
  let visible = false;
  for (let y = 0; y < 1500; y++)
    for (let x = 0; x < 1200; x++) {
      const a = alpha[y * 1200 + x];
      if (x >= 84 && x < 1116 && y >= 84 && y < 1194 && a) throw Error();
      if (a) visible = true;
    }
  if (!visible) throw Error();
  const image = await png.clone().png().toBuffer();
  if (image.length > 1048576) throw Error();
  return {
    image,
    thumb: await png
      .resize(180)
      .flatten({ background: "#e1f5fa" })
      .webp()
      .toBuffer(),
  };
}
