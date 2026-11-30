
const images: string[] = [
  "/static/media/g1.jpeg",
  "/static/media/g2.jpeg",
  "/static/media/g3.jpeg",
  "/static/media/g4.jpeg",
];

const mainImage = document.getElementById("carousel-image") as HTMLImageElement;
// Verificam daca elementul exista
if (!mainImage) throw new Error("Elementul #carousel-image nu a fost gasit.");

let currentIndex: number = 0;

function showNextImage(): void {
  currentIndex = (currentIndex + 1) % images.length;
  mainImage.src = images[currentIndex]!;

  mainImage.animate(
    [
      { opacity: 0, transform: "scale(1.08)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { duration: 700, easing: "ease-out" }
  );
}

setInterval(showNextImage, 3000);