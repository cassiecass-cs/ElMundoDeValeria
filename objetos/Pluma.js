import { Element } from "../core/element.js";

export const TIPO_PLUMA = Object.freeze({
	TINTA_AZUL: "tinta_azul",
	TINTA_NEGRA: "tinta_negra",
	FUENTE_DORADA: "fuente_dorada",
});

export const COLORES_PLUMA = Object.freeze({
	[TIPO_PLUMA.TINTA_AZUL]: ["#1e40af", "#0f172a", "#93c5fd"],
	[TIPO_PLUMA.TINTA_NEGRA]: ["#18181b", "#09090b", "#d4d4d8"],
	[TIPO_PLUMA.FUENTE_DORADA]: ["#7f1d1d", "#450a0a", "#fbbf24"],
});

export class Pluma extends Element {
	id = "pluma";
	nombre = "Pluma";
	tipo = TIPO_PLUMA.TINTA_AZUL;

	constructor(
		x = 0,
		y = 0,
		z = 1.5,
		ancho = 28,
		alto = 28,
		colores = COLORES_PLUMA[TIPO_PLUMA.TINTA_AZUL],
		tipo = TIPO_PLUMA.TINTA_AZUL
	) {
		const tipoResuelto = Object.values(TIPO_PLUMA).includes(tipo) ? tipo : TIPO_PLUMA.TINTA_AZUL;
		const paleta = Array.isArray(colores) && colores.length ? colores : COLORES_PLUMA[tipoResuelto];
		super(x, y, z, ancho, alto, paleta);
		this.tipo = tipoResuelto;
	}

	actualizar() {}

	dibujar(ctx) {
		if (!ctx) return;
		this.dibujarIcono(ctx, this.x, this.y, this.ancho, this.alto);
	}

	dibujarIcono(ctx, x, y, ancho, alto) {
		const [cuerpo, borde, clip] = this.colores;
		ctx.save();
		ctx.translate(x + ancho * 0.5, y + alto * 0.5);
		ctx.rotate(-0.65);

		ctx.fillStyle = cuerpo;
		ctx.fillRect(-ancho * 0.26, -alto * 0.08, ancho * 0.44, alto * 0.16);

		ctx.fillStyle = clip;
		ctx.fillRect(-ancho * 0.14, -alto * 0.13, ancho * 0.22, alto * 0.05);

		ctx.fillStyle = "#e2e8f0";
		ctx.beginPath();
		ctx.moveTo(ancho * 0.18, -alto * 0.08);
		ctx.lineTo(ancho * 0.36, 0);
		ctx.lineTo(ancho * 0.18, alto * 0.08);
		ctx.closePath();
		ctx.fill();

		ctx.strokeStyle = borde;
		ctx.lineWidth = 1;
		ctx.strokeRect(-ancho * 0.26, -alto * 0.08, ancho * 0.44, alto * 0.16);
		ctx.restore();
	}
}
