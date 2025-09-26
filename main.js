let showImage = true;
// Variables globales
let brushSize = 5;
let eraserSize = 20;
let isErasing = false;
let synth;
let drawing = false;
let img;
let imgLoaded = false;
let imgAlpha = 180;
let brushColor = '#ffffff';
let drawingLayer;

function setup() {
    const canvas = createCanvas(windowWidth * 0.8, windowHeight * 0.7);
    canvas.parent('canvas-container');
    drawingLayer = createGraphics(width, height);
    drawingLayer.clear();
    background(34);
    stroke(255);
    strokeWeight(brushSize);
    noFill();
    synth = new Tone.Synth().toDestination();

    // UI listeners
    document.getElementById('brushSize').addEventListener('input', (e) => {
        brushSize = e.target.value;
        strokeWeight(brushSize);
    });
    document.getElementById('eraserBtn').addEventListener('click', () => {
        isErasing = true;
        document.getElementById('eraserBtn').classList.add('active');
        document.getElementById('drawBtn').classList.remove('active');
    });
    document.getElementById('drawBtn').addEventListener('click', () => {
        isErasing = false;
        document.getElementById('drawBtn').classList.add('active');
        document.getElementById('eraserBtn').classList.remove('active');
    });
    document.getElementById('drawBtn').classList.add('active');

    // Imagen para calcar
    document.getElementById('imageInput').addEventListener('change', handleImageUpload);
    document.getElementById('clearBtn').addEventListener('click', () => {
        drawingLayer.clear();
        background(34);
        if (imgLoaded && img) {
            drawImageWithAlpha();
        }
    });
    document.getElementById('imgAlpha').addEventListener('input', (e) => {
        imgAlpha = parseInt(e.target.value);
        redrawCanvasWithImage();
    });
    document.getElementById('colorPicker').addEventListener('input', (e) => {
        brushColor = e.target.value;
    });
    document.getElementById('eraserSize').addEventListener('input', (e) => {
        eraserSize = parseInt(e.target.value);
    });
    document.getElementById('saveBtn').addEventListener('click', saveFinalImage);
    document.getElementById('toggleImgBtn').addEventListener('click', () => {
        showImage = !showImage;
        document.getElementById('eyeIcon').textContent = showImage ? '👁️' : '🙈';
        redrawCanvasWithImage();
    });
}

function draw() {
    background(34);
    if (imgLoaded && img && showImage) {
        drawImageWithAlpha();
    }
    image(drawingLayer, 0, 0);
    // Dibujo continuo sobre la imagen
    if (drawing && mouseY > 0 && mouseY < height) {
        if (isErasing) {
            drawingLayer.stroke(34);
            drawingLayer.strokeWeight(eraserSize);
        } else {
            drawingLayer.stroke(brushColor);
            drawingLayer.strokeWeight(brushSize);
        }
        drawingLayer.line(pmouseX, pmouseY, mouseX, mouseY);
        if (!isErasing) {
            let freq = map(mouseY, 0, height, 200, 800);
            synth.triggerAttackRelease(freq, '8n');
        }
    }
}

function saveFinalImage() {
    // Crear un gráfico temporal para combinar imagen y trazos
    let finalG = createGraphics(width, height);
    finalG.background(34);
    if (imgLoaded && img) {
        finalG.push();
        finalG.tint(255, imgAlpha);
        finalG.image(img, 0, 0, width, height);
        finalG.pop();
    }
    finalG.image(drawingLayer, 0, 0);
    save(finalG, 'dibujo.png');
}

function mousePressed() {
    if (mouseY > 0 && mouseY < height) {
        drawing = true;
    }
}

function mouseReleased() {
    drawing = false;
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            loadImage(e.target.result, loaded => {
                img = loaded;
                imgLoaded = true;
                redrawCanvasWithImage();
            });
        };
        reader.readAsDataURL(file);
    }
}

function drawImageWithAlpha() {
    push();
    tint(255, imgAlpha);
    image(img, 0, 0, width, height);
    pop();
}

function redrawCanvasWithImage() {
    background(34);
    if (imgLoaded && img && showImage) {
        drawImageWithAlpha();
    }
    image(drawingLayer, 0, 0);
}

function windowResized() {
    resizeCanvas(windowWidth * 0.8, windowHeight * 0.7);
    let newLayer = createGraphics(width, height);
    newLayer.clear();
    newLayer.image(drawingLayer, 0, 0, width, height);
    drawingLayer = newLayer;
    redrawCanvasWithImage();
}