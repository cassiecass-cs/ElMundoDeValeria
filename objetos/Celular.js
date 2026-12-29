import { Element } from "../core/element.js";

export const TIPO_CELULAR = Object.freeze({
	SMARTPHONE: "smartphone",
	ESCOLAR: "escolar",
	NOCTURNO: "nocturno",
});

export const COLORES_CELULAR = Object.freeze({
	[TIPO_CELULAR.SMARTPHONE]: ["#1e293b", "#0f172a", "#38bdf8"],
	[TIPO_CELULAR.ESCOLAR]: ["#334155", "#1e293b", "#34d399"],
	[TIPO_CELULAR.NOCTURNO]: ["#111827", "#030712", "#a78bfa"],
});

export class Celular extends Element {
	id = "celular";
	nombre = "Celular";
	tipo = TIPO_CELULAR.SMARTPHONE;
	bateria = 100;
	encendido = true;

	constructor(
		x = 0,
		y = 0,
		z = 1.5,
		ancho = 28,
		alto = 28,
		colores = COLORES_CELULAR[TIPO_CELULAR.SMARTPHONE],
		tipo = TIPO_CELULAR.SMARTPHONE
	) {
		const tipoResuelto = Object.values(TIPO_CELULAR).includes(tipo) ? tipo : TIPO_CELULAR.SMARTPHONE;
		const paleta = Array.isArray(colores) && colores.length ? colores : COLORES_CELULAR[tipoResuelto];
		super(x, y, z, ancho, alto, paleta);
		this.tipo = tipoResuelto;
	}

	actualizar() {}

	dibujar(ctx) {
		if (!ctx) return;
		this.dibujarIcono(ctx, this.x, this.y, this.ancho, this.alto);
	}

	dibujarIcono(ctx, x, y, ancho, alto) {
		const [marco, borde, pantalla] = this.colores;
		const w = ancho * 0.5;
		const h = alto * 0.78;
		const px = x + (ancho - w) * 0.5;
		const py = y + (alto - h) * 0.5;

		ctx.save();
		ctx.fillStyle = marco;
		ctx.beginPath();
		ctx.roundRect(px, py, w, h, 3);
		ctx.fill();

		ctx.fillStyle = this.encendido ? pantalla : "#090d16";
		ctx.fillRect(px + 2.5, py + 4, Math.max(2, w - 5), Math.max(4, h - 8.5));

		ctx.strokeStyle = borde;
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.roundRect(px, py, w, h, 3);
		ctx.stroke();
		ctx.restore();
	}
}
