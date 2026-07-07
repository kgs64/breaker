




import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';

export const drawScene = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // 1. Draw Background Grid
    ctx.fillStyle = '#f3f4f6'; // Zinc 100
    // Vertical Lines
    for(let x = 0; x < width; x+=40) ctx.fillRect(x, 0, 2, height);
    // Horizontal Lines
    for(let y = 0; y < height; y+=40) ctx.fillRect(0, y, width, 2);

    ctx.save();
    // Wall Glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';

    // 2. Draw Walls (Left and Right)
    // Left Wall
    ctx.fillStyle = '#18181b'; // Zinc 950
    ctx.fillRect(0, 0, 10, height);
    
    // Right Wall
    ctx.fillRect(width - 10, 0, 10, height);
    ctx.restore();

    // Hazard Stripes on Walls
    ctx.fillStyle = '#facc15'; // Yellow
    for(let y = 0; y < height; y += 40) {
        // Left stripes
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(10, y + 10);
        ctx.lineTo(10, y + 20);
        ctx.lineTo(0, y + 10);
        ctx.fill();

        // Right stripes
        ctx.beginPath();
        ctx.moveTo(width - 10, y);
        ctx.lineTo(width, y + 10);
        ctx.lineTo(width, y + 20);
        ctx.lineTo(width - 10, y + 10);
        ctx.fill();
    }
};