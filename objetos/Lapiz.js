import { Element } from "../core/element.js";

export const TIPO_LAPIZ = Object.freeze({
	GRAFITO: "grafito",
	COLOR: "color",
	PORTAMINAS: "portaminas",
});

export const COLORES_LAPIZ = Object.freeze({
	[TIPO_LAPIZ.GRAFITO]: ["#fbbf24", "#d97706", "#f472b6"],
	[TIPO_LAPIZ.COLOR]: ["#ef4444", "#b91c1c", "#fecaca"],
	[TIPO_LAPIZ.PORTAMINAS]: ["#64748b", "#334155", "#38bdf8"],
});

export class Lapiz extends Element {
	id = "lapiz";
	nombre = "Lápiz";
	tipo = TIPO_LAPIZ.GRAFITO;

	constructor(
		x = 0,
		y = 0,
		z = 1.5,
		ancho = 28,
		alto = 28,
		colores = COLORES_LAPIZ[TIPO_LAPIZ.GRAFITO],
		tipo = TIPO_LAPIZ.GRAFITO
	) {
		const tipoResuelto = Object.values(TIPO_LAPIZ).includes(tipo) ? tipo : TIPO_LAPIZ.GRAFITO;
		const paleta = Array.isArray(colores) && colores.length ? colores : COLORES_LAPIZ[tipoResuelto];
		super(x, y, z, ancho, alto, paleta);
		this.tipo = tipoResuelto;
	}

	actualizar() {}

	dibujar(ctx) {
		if (!ctx) return;
		this.dibujarIcono(ctx, this.x, this.y, this.ancho, this.alto);
	}

	dibujarIcono(ctx, x, y, ancho, alto) {
		const [cuerpo, borde, goma] = this.colores;
		ctx.save();
		ctx.translate(x + ancho * 0.5, y + alto * 0.5);
		ctx.rotate(-0.7);

		ctx.fillStyle = cuerpo;
		ctx.fillRect(-ancho * 0.28, -alto * 0.1, ancho * 0.46, alto * 0.2);

		ctx.fillStyle = goma;
		ctx.fillRect(-ancho * 0.38, -alto * 0.1, ancho * 0.1, alto * 0.2);

		ctx.fillStyle = "#fde68a";
		ctx.beginPath();
		ctx.moveTo(ancho * 0.18, -alto * 0.1);
		ctx.lineTo(ancho * 0.38, 0);
		ctx.lineTo(ancho * 0.18, alto * 0.1);
		ctx.closePath();
		ctx.fill();

		ctx.fillStyle = "#18181b";
		ctx.beginPath();
		ctx.moveTo(ancho * 0.3, -alto * 0.04);
		ctx.lineTo(ancho * 0.38, 0);
		ctx.lineTo(ancho * 0.3, alto * 0.04);
		ctx.closePath();
		ctx.fill();

		ctx.strokeStyle = borde;
		ctx.lineWidth = 1;
		ctx.strokeRect(-ancho * 0.28, -alto * 0.1, ancho * 0.46, alto * 0.2);
		ctx.restore();
	}
}
