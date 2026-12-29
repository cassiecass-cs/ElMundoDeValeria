import { Element } from "../core/element.js";

export const TIPO_DIARIO = Object.freeze({
	CLASICO: "clasico",
	PERSONAL: "personal",
	ESCOLAR: "escolar",
});

export const COLORES_DIARIO = Object.freeze({
	[TIPO_DIARIO.CLASICO]: ["#7c2d12", "#451a03", "#fbbf24"],
	[TIPO_DIARIO.PERSONAL]: ["#9d174d", "#500724", "#f9a8d4"],
	[TIPO_DIARIO.ESCOLAR]: ["#1d4ed8", "#1e3a8a", "#e2e8f0"],
});

export class Diario extends Element {
	id = "diario";
	nombre = "Diario";
	tipo = TIPO_DIARIO.CLASICO;
	paginas = [];

	constructor(
		x = 0,
		y = 0,
		z = 1.5,
		ancho = 28,
		alto = 28,
		colores = COLORES_DIARIO[TIPO_DIARIO.CLASICO],
		tipo = TIPO_DIARIO.CLASICO
	) {
		const tipoResuelto = Object.values(TIPO_DIARIO).includes(tipo) ? tipo : TIPO_DIARIO.CLASICO;
		const paleta = Array.isArray(colores) && colores.length ? colores : COLORES_DIARIO[tipoResuelto];
		super(x, y, z, ancho, alto, paleta);
		this.tipo = tipoResuelto;
	}

	agregarNota(texto) {
		if (typeof texto === "string" && texto.trim()) {
			this.paginas.push(texto.trim());
		}
	}

	actualizar() {}

	dibujar(ctx) {
		if (!ctx) return;
		this.dibujarIcono(ctx, this.x, this.y, this.ancho, this.alto);
	}

	dibujarIcono(ctx, x, y, ancho, alto) {
		const [portada, lomo, broche] = this.colores;
		const w = ancho * 0.56;
		const h = alto * 0.72;
		const px = x + (ancho - w) * 0.5;
		const py = y + (alto - h) * 0.5;

		ctx.save();
		ctx.fillStyle = portada;
		ctx.fillRect(px, py, w, h);

		ctx.fillStyle = lomo;
		ctx.fillRect(px, py, w * 0.22, h);

		ctx.fillStyle = "#f8fafc";
		ctx.fillRect(px + w * 0.86, py + 2, w * 0.12, h - 4);

		ctx.fillStyle = broche;
		ctx.fillRect(px + w * 0.78, py + h * 0.36, w * 0.24, h * 0.24);

		ctx.strokeStyle = "rgba(0,0,0,0.45)";
		ctx.lineWidth = 1;
		ctx.strokeRect(px, py, w, h);
		ctx.restore();
	}
}
