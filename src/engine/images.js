// The web player unpacks textures to blob URLs. Offline rendering reads the original files.
export const imageURLs = new Map();

export async function loadImage(url) {
  const im = new Image();
  im.src = imageURLs.get(url.replace(/^\//, '')) ?? url;
  try {
    await im.decode();
  } catch {
    throw new Error('Cannot load image: ' + url);
  }
  return im;
}
