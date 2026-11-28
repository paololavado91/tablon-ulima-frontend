export async function prepararFoto(archivo) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type))
    throw new Error('Selecciona una imagen JPG, PNG o WebP.');
  if (archivo.size > 15 * 1024 * 1024)
    throw new Error('La imagen original supera los 15 MB. Selecciona una más pequeña.');
  let foto;
  {
    let imagen;
    try {
      imagen = await createImageBitmap(archivo);
    } catch {
      throw new Error('No se pudo leer la imagen. Selecciona otro archivo.');
    }
    const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(imagen.width * escala);
    canvas.height = Math.round(imagen.height * escala);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height);
    imagen.close();
    // Algunas fotos tienen una extensión distinta de su contenido; las normalizamos al cargarlas.
    for (const calidad of [0.85, 0.7, 0.5, 0.3]) {
      foto = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', calidad));
      if (foto && foto.size <= 1024 * 1024) break;
    }
  }
  if (!foto || foto.size > 1024 * 1024)
    throw new Error('No se pudo reducir la imagen a 1 MB. Selecciona una más pequeña.');
  const contenido = await new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(String(lector.result).split(',')[1]);
    lector.onerror = () => reject(new Error('No se pudo leer la foto.'));
    lector.readAsDataURL(foto);
  });
  return { nombre: archivo.name.slice(0, 150), mime: foto.type, contenido };
}
