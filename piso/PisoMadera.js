// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_MADERA = Object.freeze({
	ROBLE: "Roble",
	PINO: "Pino",
	CAOBA: "Caoba",
	SAKURA: "Sakura",
});

export const ACABADO_MADERA = Object.freeze({
	MATE: "mate",
	SATINADO: "satinado",
	BRILLANTE: "brillante",
	BARNIZADO: "barnizado",
});

export const ORIENTACION_PISO = Object.freeze({
	HORIZONTAL: "horizontal",
	VERTICAL: "vertical",
	DIAGONAL: "diagonal",
});

export const COLORES_MADERA = Object.freeze({
	[TIPO_MADERA.ROBLE]: ["#b6895b", "#9b6d43", "#7d5432"],
	[TIPO_MADERA.PINO]: ["#deb887", "#cfa36e", "#b98a55"],
	[TIPO_MADERA.CAOBA]: ["#7c3f2c", "#632f20", "#4d2216"],
	[TIPO_MADERA.SAKURA]: ["#d99b8c", "#c68375", "#b06d60"],
});

export class PisoMadera extends Element {
	tipo = TIPO_MADERA.ROBLE;
	acabado = ACABADO_MADERA.MATE;
	tablas = 6;
	columnas = 3;
	orientacion = ORIENTACION_PISO.HORIZONTAL;

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_MADERA[TIPO_MADERA.ROBLE],
		tipo = TIPO_MADERA.ROBLE,
		acabado = ACABADO_MADERA.MATE,
		tablas = 6,
		orientacion = ORIENTACION_PISO.HORIZONTAL,
		columnas = 3
	) {
		const listaColores =
			Array.isArray(colores) && colores.length > 0
				? colores
				: COLORES_MADERA[tipo] ?? COLORES_MADERA[TIPO_MADERA.ROBLE];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.acabado = acabado;
		this.tablas = Math.max(1, Number(tablas) || 1);
		this.columnas = Math.max(1, Number(columnas) || 1);
		this.orientacion = orientacion;
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const colores =
			Array.isArray(this.colores) && this.colores.length > 0
				? this.colores
				: COLORES_MADERA[this.tipo] ?? COLORES_MADERA[TIPO_MADERA.ROBLE];

		const filas = Math.max(1, Math.floor(this.tablas));
		const cols = Math.max(1, Math.floor(this.columnas));

		ctx.save();

		// Recorte al rectángulo del piso (x, y, ancho, alto)
		ctx.beginPath();
		ctx.rect(this.x, this.y, this.ancho, this.alto);
		ctx.clip();

		// Fondo base
		ctx.fillStyle = colores[0];
		ctx.fillRect(this.x, this.y, this.ancho, this.alto);

		if (this.orientacion === ORIENTACION_PISO.DIAGONAL) {
			const diagonal = Math.hypot(this.ancho, this.alto);
			const altoCelda = diagonal / filas;
			const anchoCelda = (diagonal * 2) / cols;
			const cx = this.x + this.ancho / 2;
			const cy = this.y + this.alto / 2;

			ctx.translate(cx, cy);
			ctx.rotate(-Math.PI / 4);

			for (let f = 0; f < filas * 2; f++) {
				const offsetFila = (f % 2) * (anchoCelda * 0.5);
				const ty = -diagonal + f * altoCelda;

				for (let c = -1; c <= cols; c++) {
					const tx = -diagonal + c * anchoCelda + offsetFila;
					this.#dibujarTabla(ctx, tx, ty, anchoCelda, altoCelda, colores, f, c);
				}
			}
		} else {
			// En HORIZONTAL: filas = capas, columnas = tablas por fila.
			// En VERTICAL: intercambiamos ejes para que las tablas corran a lo largo.
			const esVertical = this.orientacion === ORIENTACION_PISO.VERTICAL;
			const totalFilas = esVertical ? cols : filas;
			const totalCols = esVertical ? filas : cols;

			const altoCelda = this.alto / totalFilas;
			const anchoCelda = this.ancho / totalCols;

			for (let f = 0; f < totalFilas; f++) {
				const offsetFila = esVertical ? 0 : (f % 2) * (anchoCelda * 0.5);
				const ty = this.y + f * altoCelda;

				for (let c = -1; c <= totalCols; c++) {
					const offsetCol = esVertical ? (c % 2) * (altoCelda * 0.5) : 0;
					const tx = this.x + c * anchoCelda;
					this.#dibujarTabla(
						ctx,
						tx,
						ty + offsetCol,
						anchoCelda,
						altoCelda,
						colores,
						f,
						c + (offsetFila ? 0.5 : 0)
					);
				}
			}
		}

		// Aplicar efecto visual según el acabado
		this.#aplicarAcabado(ctx);

		// Borde sutil del piso
		ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
		ctx.lineWidth = 1;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}

	#dibujarTabla(ctx, x, y, ancho, alto, colores, fila, col) {
		const semilla = Math.abs(Math.floor(fila * 7 + col * 13));
		const colorBase = colores[semilla % colores.length];
		const colorVeta = colores[(semilla + 1) % colores.length];

		ctx.fillStyle = colorBase;
		ctx.fillRect(x, y, ancho, alto);

		// Veta sutil dentro de cada tabla
		ctx.strokeStyle = colorVeta;
		ctx.globalAlpha = 0.22;
		ctx.lineWidth = 1;
		ctx.beginPath();
		if (this.orientacion === ORIENTACION_PISO.VERTICAL) {
			const vetaX = x + ancho * 0.5;
			ctx.moveTo(vetaX, y);
			ctx.lineTo(vetaX, y + alto);
		} else {
			const vetaY = y + alto * 0.5;
			ctx.moveTo(x, vetaY);
			ctx.lineTo(x + ancho, vetaY);
		}
		ctx.stroke();

		// Junta / separación entre tablas (filas y columnas)
		ctx.globalAlpha = 0.45;
		ctx.strokeStyle = "#2b1b12";
		ctx.lineWidth = 1;
		ctx.strokeRect(x, y, ancho, alto);
		ctx.globalAlpha = 1;
	}

	#aplicarAcabado(ctx) {
		switch (this.acabado) {
			case ACABADO_MADERA.BRILLANTE: {
				const grad = ctx.createLinearGradient(
					this.x,
					this.y,
					this.x + this.ancho,
					this.y + this.alto
				);
				grad.addColorStop(0, "rgba(255, 255, 255, 0.28)");
				grad.addColorStop(0.5, "rgba(255, 255, 255, 0.04)");
				grad.addColorStop(1, "rgba(255, 255, 255, 0.22)");
				ctx.fillStyle = grad;
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_MADERA.SATINADO: {
				ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_MADERA.BARNIZADO: {
				ctx.fillStyle = "rgba(120, 62, 12, 0.16)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
			case ACABADO_MADERA.MATE:
			default: {
				ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
				ctx.fillRect(this.x, this.y, this.ancho, this.alto);
				break;
			}
		}
	}
}
