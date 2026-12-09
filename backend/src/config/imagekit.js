import ImageKit from 'imagekit';

export const imagekit = new ImageKit({
  privateKey:process.env.IMAGE_KIT,
  publicKey:process.env.IMAGE_KIT_PUBLIC,
  urlEndpoint:process.env.IMAGE_KIT_URL
});