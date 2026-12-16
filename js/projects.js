// ============================================================
//  TUS PROYECTOS
//  Para agregar, quitar o cambiar un proyecto, edita esta lista.
//  - cover: imagen de portada (la que se ve en la grilla)
//  - images: imágenes que se ven al abrir el proyecto
//  - section: "Producto" (casos de estudio) o "Playground" (gráfica, motion, cine)
//  - role / tools: tu rol y las herramientas (si lo dejas vacío, no se muestra)
//  - color: color del clip en la línea de tiempo
// ============================================================

const CDN = "https://mir-s3-cdn-cf.behance.net";

window.PROJECTS = [
  {
    id: "carelinx",
    section: "Producto", // "Producto" o "Playground"
    role: "Diseño UX/UI",
    tools: "",
    title: "Carelinx",
    year: "2022",
    tags: ["UX/UI", "Mobile", "Design Challenge"],
    color: "#F27A54",
    summary:
      "App que conecta a familias con cuidadores a domicilio para personas mayores: agenda de entrevistas, seguimiento y reservas en un flujo simple y cálido.",
    cover: `${CDN}/projects/max_808_webp/19cf30157383467.Y3JvcCwxMDc0LDg0MCwxNDYsMTA.png`,
    images: [`${CDN}/project_modules/max_3840_webp/bacca4157383467.6377a2264d505.png`],
    behance: "https://www.behance.net/gallery/157383467/Carelinx",
  },
  {
    id: "saqui",
    section: "Producto", // "Producto" o "Playground"
    role: "Diseño UX/UI",
    tools: "",
    title: "Saqui",
    year: "2021",
    tags: ["UX/UI", "Mobile App"],
    color: "#7B6CF6",
    summary:
      "Diseño de aplicación móvil: investigación, arquitectura de información e interfaz de principio a fin.",
    cover: `${CDN}/projects/max_808_webp/a2ac51127007571.Y3JvcCwyMzM5LDE4MzAsMTczLDA.png`,
    images: [`${CDN}/project_modules/max_3840_webp/7f1298127007571.62be990eb2bbd.png`],
    behance: "https://www.behance.net/gallery/127007571/Saqui-Mobile-Application",
  },
  {
    id: "baart",
    section: "Producto", // "Producto" o "Playground"
    role: "Diseño UX/UI",
    tools: "",
    title: "baART",
    year: "2021",
    tags: ["UX/UI", "Mobile App"],
    color: "#E8C547",
    summary:
      "Aplicación móvil del mundo del arte: exploración visual, sistema de componentes y prototipo navegable.",
    cover: `${CDN}/projects/max_808_webp/e250f9127009255.Y3JvcCwyNjQzLDIwNjcsMTUwLDU4.png`,
    images: [`${CDN}/project_modules/max_3840_webp/998b0f127009255.62c5c8695034c.png`],
    behance: "https://www.behance.net/gallery/127009255/baART-Mobile-App",
  },
  {
    id: "asistente-contable",
    section: "Producto", // "Producto" o "Playground"
    role: "Diseño UX/UI",
    tools: "Figma, Adobe XD, Sketch, Illustrator",
    title: "Asistente Contable",
    year: "2022",
    tags: ["Web App", "UX/UI", "Tesis"],
    color: "#4FB3A9",
    summary:
      "Proyecto de tesis: asistente contable web. Diseñado con Figma, XD, Sketch e Illustrator.",
    cover: `${CDN}/projects/max_808_webp/d49a7e147560471.Y3JvcCwyNDU0LDE5MjAsMTcwLDA.png`,
    images: [`${CDN}/project_modules/max_3840_webp/19c154147560471.62c73a2a05ea1.png`],
    behance: "https://www.behance.net/gallery/147560471/Asistente-Contable-Web-Proyecto-Tesis",
  },
  {
    id: "festival-rec",
    section: "Playground", // "Producto" o "Playground"
    role: "Branding y motion",
    tools: "",
    title: "Festival Rec 2017",
    year: "2017",
    tags: ["Branding", "Motion", "Drippin' studio"],
    color: "#E5473A",
    summary:
      "Identidad y piezas animadas para el Festival Rec, en colaboración con Drippin' studio. Más de 1.500 valoraciones en Behance.",
    cover: `${CDN}/projects/max_808_webp/5df1d369786835.Y3JvcCw2OTYsNTQ0LDQ1NCwxMjk.png`,
    images: [
      `${CDN}/project_modules/fs_webp/c6019869786835.5b8dc8dd134eb.png`,
      `${CDN}/project_modules/fs_webp/b9ca5769786835.5b8dc8dd139bb.png`,
      `${CDN}/project_modules/fs_webp/90992969786835.5b8dc8dd1239d.png`,
      `${CDN}/project_modules/fs_webp/f1d6cf69786835.5b8dc8dd129f1.png`,
      `${CDN}/project_modules/fs_webp/7ce53b69786835.5b8dc8dd12fd2.png`,
      `${CDN}/project_modules/max_3840_webp/8f51ea69786835.5b8dcf44f30f6.png`,
      `${CDN}/project_modules/max_3840_webp/23b1d969786835.5b8dcd440f66a.png`,
      `${CDN}/project_modules/max_3840_webp/5e86b869786835.5b8dcd440fb27.png`,
      `${CDN}/project_modules/max_3840_webp/cac36969786835.5bbad993c0780.png`,
      `${CDN}/project_modules/fs_webp/bbd4a769786835.5b8dd2b685a9e.png`,
    ],
    behance: "https://www.behance.net/gallery/69786835/Festival-Rec-2017",
  },
  {
    id: "lottie-logo",
    section: "Playground", // "Producto" o "Playground"
    role: "Motion",
    tools: "After Effects, Lottie",
    title: "Logo animado / Lottie",
    year: "2021",
    tags: ["Motion", "After Effects", "Lottie"],
    color: "#F2A3C6",
    summary: "Animación de logo exportada como GIF y archivo Lottie para web y apps.",
    cover: `${CDN}/projects/max_808_webp/f4e3ab127004259.Y3JvcCwxMTU5LDkwNiw3NTcsMA.png`,
    images: [`${CDN}/project_modules/max_1200/c8f9e7127004259.6138ecca2b59d.gif`],
    behance: "https://www.behance.net/gallery/127004259/Gif-LogoLottie-File",
  },
];
