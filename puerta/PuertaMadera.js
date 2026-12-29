// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_PUERTA_MADERA = Object.freeze({
	ROBLE: "Roble",
	PINO: "Pino",
	CAOBA: "Caoba",
	NOGAL: "Nogal",
});

export const ESTILO_PUERTA = Object.freeze({
	TABLERO: "tablero",
	LISA: "lisa",
	DUELA: "duela",
	RUSTICA: "rustica",
});

export const APERTURA_PUERTA = Object.freeze({
	CERRADA: "cerrada",
	ABIERTA_IZQ: "abierta_izq",
	ABIERTA_DER: "abierta_der",
});

export const ORIENTACION_PUERTA = Object.freeze({
	HORIZONTAL: "horizontal", // Muros norte / sur
	VERTICAL: "vertical",     // Muros este / oeste
});

export const COLORES_PUERTA_MADERA = Object.freeze({
	[TIPO_PUERTA_MADERA.ROBLE]: ["#9c6b3f", "#83552e", "#694121"],
	[TIPO_PUERTA_MADERA.PINO]: ["#cfa16b", "#b88852", "#9f703e"],
	[TIPO_PUERTA_MADERA.CAOBA]: ["#6f3626", "#58281b", "#421b11"],
	[TIPO_PUERTA_MADERA.NOGAL]: ["#5d4332", "#483325", "#352419"],
});

export class PuertaMadera extends Element {
	tipo = TIPO_PUERTA_MADERA.ROBLE;
	estilo = ESTILO_PUERTA.TABLERO;
	apertura = APERTURA_PUERTA.CERRADA;
	orientacion = ORIENTACION_PUERTA.HORIZONTAL;
	abreHaciaFuera = true;
	colorMarco = "#3b2416";
	colorHerraje = "#c8a45d";

	// 0 = cerrada (ocupa todo el vano), 1 = abierta (plegada a un lado)
	progresoApertura = 0;
	objetivoApertura = 0;
	velocidadAnimacion = 4.0;
	proporcionAbierta = 0.16; // ancho mínimo visible al quedar abierta

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_PUERTA_MADERA[TIPO_PUERTA_MADERA.ROBLE],
		tipo = TIPO_PUERTA_MADERA.ROBLE,
		estilo = ESTILO_PUERTA.TABLERO,
		apertura = APERTURA_PUERTA.CERRADA,
		colorMarco = "#3b2416",
		colorHerraje = "#c8a45d",
		orientacion = ORIENTACION_PUERTA.HORIZONTAL,
		abreHaciaFuera = true
	) {
		const listaColores =
			Array.isArray(colores) && colores.length > 0
				? colores
				: COLORES_PUERTA_MADERA[tipo] ?? COLORES_PUERTA_MADERA[TIPO_PUERTA_MADERA.ROBLE];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.orientacion = orientacion;
		this.abreHaciaFuera = abreHaciaFuera;
		this.colorMarco = colorMarco;
		this.colorHerraje = colorHerraje;

		this.setApertura(apertura, true);
	}

	setApertura(apertura, instantaneo = false) {
		this.apertura = apertura;
		this.objetivoApertura = apertura === APERTURA_PUERTA.CERRADA ? 0 : 1;
		if (instantaneo) {
			this.progresoApertura = this.objetivoApertura;
		}
	}

	abrir(lado = APERTURA_PUERTA.ABIERTA_DER) {
		const dir =
			lado === APERTURA_PUERTA.ABIERTA_IZQ
				? APERTURA_PUERTA.ABIERTA_IZQ
				: APERTURA_PUERTA.ABIERTA_DER;
		this.setApertura(dir, false);
	}

	cerrar() {
		this.setApertura(APERTURA_PUERTA.CERRADA, false);
	}

	alternar(lado = APERTURA_PUERTA.ABIERTA_DER) {
		if (this.estaAbierta() || this.objetivoApertura > 0) {
			this.cerrar();
		} else {
			this.abrir(lado);
		}
	}

	estaAbierta() {
		return this.progresoApertura >= 0.85;
	}

	actualizar(dt = 0.016) {
		const paso = this.velocidadAnimacion * Math.max(0, dt);
		if (this.progresoApertura < this.objetivoApertura) {
			this.progresoApertura = Math.min(this.objetivoApertura, this.progresoApertura + paso);
		} else if (this.progresoApertura > this.objetivoApertura) {
			this.progresoApertura = Math.max(this.objetivoApertura, this.progresoApertura - paso);
		}
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const colores =
			Array.isArray(this.colores) && this.colores.length > 0
				? this.colores
				: COLORES_PUERTA_MADERA[this.tipo] ?? COLORES_PUERTA_MADERA[TIPO_PUERTA_MADERA.ROBLE];

		const esHorizontal = this.orientacion === ORIENTACION_PUERTA.HORIZONTAL;
		const grosorMarco = Math.max(4, Math.min(this.ancho, this.alto) * 0.12);

		const vanoX = this.x + grosorMarco;
		const vanoY = this.y + grosorMarco;
		const vanoAncho = Math.max(1, this.ancho - grosorMarco * 2);
		const vanoAlto = Math.max(1, this.alto - grosorMarco * 2);

		ctx.save();

		// 1. Hueco oscuro de salida (siempre visible al abrir)
		ctx.fillStyle = "#0e0906";
		ctx.fillRect(vanoX, vanoY, vanoAncho, vanoAlto);

		// 2. Marco exterior completo
		ctx.fillStyle = this.colorMarco;
		ctx.fillRect(this.x, this.y, this.ancho, grosorMarco);
		ctx.fillRect(this.x, this.y + this.alto - grosorMarco, this.ancho, grosorMarco);
		ctx.fillRect(this.x, this.y, grosorMarco, this.alto);
		ctx.fillRect(this.x + this.ancho - grosorMarco, this.y, grosorMarco, this.alto);

		// 3. Hoja que ocupa todo el marco cerrada y se pliega a un lado al abrirse
		const factor = 1 - this.progresoApertura * (1 - this.proporcionAbierta);
		const esIzq = this.apertura === APERTURA_PUERTA.ABIERTA_IZQ;

		let hojaX = vanoX;
		let hojaY = vanoY;
		let hojaW = vanoAncho;
		let hojaH = vanoAlto;

		if (esHorizontal) {
			hojaW = Math.max(6, vanoAncho * factor);
			hojaX = esIzq ? vanoX : vanoX + vanoAncho - hojaW;
		} else {
			hojaH = Math.max(6, vanoAlto * factor);
			hojaY = esIzq ? vanoY : vanoY + vanoAlto - hojaH;
		}

		this.#dibujarHoja(ctx, hojaX, hojaY, hojaW, hojaH, colores, esHorizontal, esIzq);

		// Borde del marco
		ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(this.x, this.y, this.ancho, this.alto);

		ctx.restore();
	}

	#dibujarHoja(ctx, x, y, ancho, alto, colores, esHorizontal, bisagraEnInicio) {
		ctx.save();
		ctx.beginPath();
		ctx.rect(x, y, ancho, alto);
		ctx.clip();

		ctx.fillStyle = colores[0];
		ctx.fillRect(x, y, ancho, alto);

		if (esHorizontal) {
			if (this.estilo === ESTILO_PUERTA.TABLERO) {
				const padX = Math.max(3, ancho * 0.08);
				const padY = Math.max(3, alto * 0.14);
				const gap = Math.max(2, ancho * 0.05);
				const panelW = (ancho - padX * 2 - gap) / 2;

				if (panelW > 5) {
					ctx.fillStyle = colores[1] ?? colores[0];
					ctx.fillRect(x + padX, y + padY, panelW, alto - padY * 2);
					ctx.fillRect(x + padX + panelW + gap, y + padY, panelW, alto - padY * 2);

					ctx.strokeStyle = "rgba(28, 16, 8, 0.45)";
					ctx.lineWidth = 1;
					ctx.strokeRect(x + padX, y + padY, panelW, alto - padY * 2);
					ctx.strokeRect(x + padX + panelW + gap, y + padY, panelW, alto - padY * 2);
				}
			} else if (this.estilo === ESTILO_PUERTA.DUELA || this.estilo === ESTILO_PUERTA.RUSTICA) {
				const duelas = 3;
				const h = alto / duelas;
				for (let i = 0; i < duelas; i++) {
					ctx.fillStyle = colores[i % colores.length];
					ctx.fillRect(x, y + i * h, ancho, h);
					ctx.strokeStyle = "rgba(28, 16, 8, 0.4)";
					ctx.strokeRect(x, y + i * h, ancho, h);
				}
			}

			if (ancho > 18) {
				const mx = bisagraEnInicio ? x + ancho * 0.88 : x + ancho * 0.12;
				const my = y + alto * 0.5;
				ctx.fillStyle = this.colorHerraje;
				ctx.beginPath();
				ctx.arc(mx, my, Math.max(2.5, Math.min(ancho, alto) * 0.08), 0, Math.PI * 2);
				ctx.fill();
			}
		} else {
			if (this.estilo === ESTILO_PUERTA.TABLERO) {
				const padX = Math.max(3, ancho * 0.14);
				const padY = Math.max(3, alto * 0.08);
				const gap = Math.max(2, alto * 0.05);
				const panelH = (alto - padY * 2 - gap) / 2;

				if (panelH > 5) {
					ctx.fillStyle = colores[1] ?? colores[0];
					ctx.fillRect(x + padX, y + padY, ancho - padX * 2, panelH);
					ctx.fillRect(x + padX, y + padY + panelH + gap, ancho - padX * 2, panelH);
				}
			}

			if (alto > 18) {
				const mx = x + ancho * 0.5;
				const my = bisagraEnInicio ? y + alto * 0.88 : y + alto * 0.12;
				ctx.fillStyle = this.colorHerraje;
				ctx.beginPath();
				ctx.arc(mx, my, Math.max(2.5, Math.min(ancho, alto) * 0.08), 0, Math.PI * 2);
				ctx.fill();
			}
		}

		ctx.restore();
	}
}
