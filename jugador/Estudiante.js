// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const SEXO_ESTUDIANTE = Object.freeze({
	HOMBRE: "hombre",
	MUJER: "mujer",
});

export const ESTILO_UNIFORME = Object.freeze({
	FORMAL: "formal",
	DEPORTIVO: "deportivo",
	GALA: "gala",
	CASUAL: "casual",
});

export const ESTILO_CABELLO = Object.freeze({
	CORTO: "corto",
	LARGO: "largo",
	MELENA: "melena",
	COLETA: "coleta",
	DOBLE_COLETA: "doble_coleta",
	TRENZA: "trenza",
	RAPADO: "rapado",
});

export const DIRECCION_PERSONAJE = Object.freeze({
	ARRIBA: "arriba",
	ABAJO: "abajo",
	IZQUIERDA: "izquierda",
	DERECHA: "derecha",
});

export const TONOS_PIEL = Object.freeze({
	CLARA: "#f1c27d",
	MEDIA: "#e0ac69",
	BRONCEADA: "#c68642",
	OSCURA: "#8d5524",
});

export const COLORES_CABELLO = Object.freeze({
	NEGRO: "#1f1a17",
	CASTANO: "#5a3825",
	RUBIO: "#d4a64a",
	PELIRROJO: "#9e3b24",
	GRIS: "#8c939b",
});

export const COLORES_UNIFORME = Object.freeze({
	[ESTILO_UNIFORME.FORMAL]: {
		superior: "#1e3a5f",
		inferior: "#2c353d",
		acento: "#e2e8f0",
		calzado: "#231f20",
	},
	[ESTILO_UNIFORME.DEPORTIVO]: {
		superior: "#2563eb",
		inferior: "#1e293b",
		acento: "#f8fafc",
		calzado: "#e2e8f0",
	},
	[ESTILO_UNIFORME.GALA]: {
		superior: "#312e81",
		inferior: "#111827",
		acento: "#fbbf24",
		calzado: "#18181b",
	},
	[ESTILO_UNIFORME.CASUAL]: {
		superior: "#4d7c0f",
		inferior: "#3f4e4f",
		acento: "#fef3c7",
		calzado: "#4a3525",
	},
});

export class Estudiente extends Element {
	nombre = "Estudiante";
	sexo = SEXO_ESTUDIANTE.HOMBRE;
	uniforme = ESTILO_UNIFORME.FORMAL;
	direccion = DIRECCION_PERSONAJE.ABAJO;

	// Atributos humanos
	edad = 16;
	energia = 100;
	velocidad = 135; // px por segundo

	// Características físicas
	fisico = {
		piel: TONOS_PIEL.MEDIA,
		cabello: COLORES_CABELLO.CASTANO,
		estiloCabello: ESTILO_CABELLO.CORTO,
		estatura: 1.0,
	};

	paletaUniforme = COLORES_UNIFORME[ESTILO_UNIFORME.FORMAL];

	// Estado de movimiento y animación
	vx = 0;
	vy = 0;
	tiempoCaminata = 0;
	estaCaminando = false;

	constructor(
		x,
		y,
		z,
		ancho = 32,
		alto = 32,
		colores = COLORES_UNIFORME[ESTILO_UNIFORME.FORMAL],
		sexo = SEXO_ESTUDIANTE.HOMBRE,
		uniforme = ESTILO_UNIFORME.FORMAL,
		caracteristicas = {},
		nombre = "Estudiante",
		edad = 16
	) {
		const sexoResuelto = Object.values(SEXO_ESTUDIANTE).includes(sexo)
			? sexo
			: SEXO_ESTUDIANTE.HOMBRE;

		const uniformeResuelto = Object.values(ESTILO_UNIFORME).includes(uniforme)
			? uniforme
			: ESTILO_UNIFORME.FORMAL;

		const paletaResuelta = Estudiente.#resolverUniforme(colores, uniformeResuelto);
		const listaColores = [
			paletaResuelta.superior,
			paletaResuelta.inferior,
			paletaResuelta.acento,
		];

		super(x, y, z, ancho, alto, listaColores);

		this.nombre = nombre;
		this.sexo = sexoResuelto;
		this.uniforme = uniformeResuelto;
		this.edad = edad;
		this.paletaUniforme = paletaResuelta;

		const estiloCabelloDefault =
			sexoResuelto === SEXO_ESTUDIANTE.MUJER
				? ESTILO_CABELLO.LARGO
				: ESTILO_CABELLO.CORTO;

		this.fisico = {
			piel: caracteristicas.piel ?? TONOS_PIEL.MEDIA,
			cabello: caracteristicas.cabello ?? COLORES_CABELLO.CASTANO,
			estiloCabello: caracteristicas.estiloCabello ?? estiloCabelloDefault,
			estatura: Number.isFinite(caracteristicas.estatura) ? caracteristicas.estatura : 1.0,
		};
	}

	static #resolverUniforme(colores, uniforme) {
		const base = COLORES_UNIFORME[uniforme] ?? COLORES_UNIFORME[ESTILO_UNIFORME.FORMAL];

		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				superior: colores.superior ?? base.superior,
				inferior: colores.inferior ?? base.inferior,
				acento: colores.acento ?? base.acento,
				calzado: colores.calzado ?? base.calzado,
			};
		}
		if (Array.isArray(colores) && colores.length > 0) {
			return {
				...base,
				superior: colores[0],
				inferior: colores[1] ?? base.inferior,
				acento: colores[2] ?? base.acento,
			};
		}
		return base;
	}

	setVelocidadVector(vx, vy) {
		this.vx = vx;
		this.vy = vy;
		this.estaCaminando = Math.hypot(vx, vy) > 1;

		if (Math.abs(vx) > Math.abs(vy)) {
			if (vx > 0) this.direccion = DIRECCION_PERSONAJE.DERECHA;
			else if (vx < 0) this.direccion = DIRECCION_PERSONAJE.IZQUIERDA;
		} else if (Math.abs(vy) > 0) {
			if (vy > 0) this.direccion = DIRECCION_PERSONAJE.ABAJO;
			else if (vy < 0) this.direccion = DIRECCION_PERSONAJE.ARRIBA;
		}
	}

	setUniforme(uniforme, colores = null) {
		if (Object.values(ESTILO_UNIFORME).includes(uniforme)) {
			this.uniforme = uniforme;
		}
		this.paletaUniforme = Estudiente.#resolverUniforme(colores, this.uniforme);
		this.colores = [
			this.paletaUniforme.superior,
			this.paletaUniforme.inferior,
			this.paletaUniforme.acento,
		];
	}

	setPeinado(estiloCabello, colorCabello = null) {
		if (Object.values(ESTILO_CABELLO).includes(estiloCabello)) {
			this.fisico.estiloCabello = estiloCabello;
		}
		if (colorCabello) {
			this.fisico.cabello = colorCabello;
		}
	}

	actualizar(dt = 0.016) {
		const d = Math.max(0, dt);

		if (this.estaCaminando) {
			this.x += this.vx * d;
			this.y += this.vy * d;
			this.tiempoCaminata += d * 12;
			this.energia = Math.max(0, this.energia - d * 1.2);
		} else {
			this.tiempoCaminata = 0;
			this.energia = Math.min(100, this.energia + d * 3);
		}
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const cx = this.x + this.ancho / 2;
		const cy = this.y + this.alto / 2;
		const escala = Math.max(0.85, Math.min(1.18, this.fisico.estatura));
		const fase = this.estaCaminando ? Math.sin(this.tiempoCaminata) : 0;
		const reboteCuerpo = this.estaCaminando ? Math.abs(Math.cos(this.tiempoCaminata)) * -2.2 : 0;

		const w = this.ancho * escala;
		const h = this.alto * escala;
		const x = -w / 2;
		const y = -h / 2 + reboteCuerpo;

		ctx.save();
		ctx.translate(cx, cy);

		// Sombra en el piso
		ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
		ctx.beginPath();
		ctx.ellipse(0, h * 0.44, w * 0.38, h * 0.14, 0, 0, Math.PI * 2);
		ctx.fill();

		// Piernas y pies animados
		this.#dibujarPiernas(ctx, x, y, w, h, fase);

		// Torso, uniforme y brazos/manos animados
		this.#dibujarUniforme(ctx, x, y, w, h, fase);

		// Cabeza y cabello (frente o espalda)
		this.#dibujarCabeza(ctx, x, y, w, h, fase);

		ctx.restore();
	}

	#dibujarPiernas(ctx, x, y, w, h, fase) {
		const { inferior, calzado } = this.paletaUniforme;
		const esLateral =
			this.direccion === DIRECCION_PERSONAJE.IZQUIERDA ||
			this.direccion === DIRECCION_PERSONAJE.DERECHA;

		const piernaW = w * (esLateral ? 0.2 : 0.18);
		const piernaH = h * 0.22;
		const baseY = y + h * 0.66;

		const pasoIzq = fase * (esLateral ? 5.2 : 3.2);
		const pasoDer = -fase * (esLateral ? 5.2 : 3.2);

		const xIzq = esLateral ? x + w * 0.4 : x + w * 0.27;
		const xDer = esLateral ? x + w * 0.42 : x + w * 0.55;

		// Pierna izquierda
		ctx.fillStyle = inferior;
		ctx.fillRect(xIzq + pasoIzq * 0.55, baseY, piernaW, piernaH);

		// Pierna derecha
		ctx.fillStyle = inferior;
		ctx.fillRect(xDer + pasoDer * 0.55, baseY, piernaW, piernaH);

		// Pies / calzado
		ctx.fillStyle = calzado;
		ctx.fillRect(xIzq + pasoIzq - 1, baseY + piernaH - 3, piernaW + 2, 5.5);
		ctx.fillRect(xDer + pasoDer - 1, baseY + piernaH - 3, piernaW + 2, 5.5);
	}

	#dibujarUniforme(ctx, x, y, w, h, fase) {
		const { superior, inferior, acento } = this.paletaUniforme;
		const torsoY = y + h * 0.43;
		const torsoH = h * 0.26;
		const esEspalda = this.direccion === DIRECCION_PERSONAJE.ARRIBA;

		// Brazos y manos en contrafase con las piernas
		const brazoW = w * 0.13;
		const brazoH = h * 0.23;
		const balanceoBrazo = fase * 4.5;

		const brazoIzqY = torsoY + 2 - balanceoBrazo * 0.5;
		const brazoDerY = torsoY + 2 + balanceoBrazo * 0.5;

		// Brazo izquierdo + mano
		ctx.fillStyle = superior;
		ctx.fillRect(x + w * 0.06, brazoIzqY, brazoW, brazoH);
		ctx.fillStyle = this.fisico.piel;
		ctx.beginPath();
		ctx.arc(x + w * 0.06 + brazoW / 2, brazoIzqY + brazoH, brazoW * 0.48, 0, Math.PI * 2);
		ctx.fill();

		// Brazo derecho + mano
		ctx.fillStyle = superior;
		ctx.fillRect(x + w * 0.81, brazoDerY, brazoW, brazoH);
		ctx.fillStyle = this.fisico.piel;
		ctx.beginPath();
		ctx.arc(x + w * 0.81 + brazoW / 2, brazoDerY + brazoH, brazoW * 0.48, 0, Math.PI * 2);
		ctx.fill();

		// Torso
		ctx.fillStyle = superior;
		ctx.fillRect(x + w * 0.2, torsoY, w * 0.6, torsoH);

		// Falda para mujer en uniforme formal o gala
		if (
			this.sexo === SEXO_ESTUDIANTE.MUJER &&
			(this.uniforme === ESTILO_UNIFORME.FORMAL || this.uniforme === ESTILO_UNIFORME.GALA)
		) {
			ctx.fillStyle = inferior;
			ctx.beginPath();
			ctx.moveTo(x + w * 0.19, torsoY + torsoH - 2);
			ctx.lineTo(x + w * 0.81, torsoY + torsoH - 2);
			ctx.lineTo(x + w * 0.9, torsoY + torsoH + h * 0.13);
			ctx.lineTo(x + w * 0.1, torsoY + torsoH + h * 0.13);
			ctx.closePath();
			ctx.fill();
		}

		// Detalle frontal (solo si no está de espaldas)
		if (!esEspalda) {
			ctx.fillStyle = acento;
			ctx.fillRect(x + w * 0.46, torsoY + 2, w * 0.08, torsoH * 0.65);
		}

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.2;
		ctx.strokeRect(x + w * 0.2, torsoY, w * 0.6, torsoH);
	}

	#dibujarCabeza(ctx, x, y, w, h, fase) {
		const radio = Math.min(w, h) * 0.25;
		const cx = 0;
		const cy = y + h * 0.26;
		const estilo = this.fisico.estiloCabello;
		const colorCabello = this.fisico.cabello;
		const esEspalda = this.direccion === DIRECCION_PERSONAJE.ARRIBA;
		const vaiven = fase * 2.2;

		// 1. Capas largas / coletas / trenzas (detrás del cuerpo)
		ctx.fillStyle = colorCabello;

		if (estilo === ESTILO_CABELLO.LARGO) {
			ctx.beginPath();
			ctx.roundRect(cx - radio * 1.28, cy - radio * 0.25, radio * 2.56, h * 0.56, radio * 0.55);
			ctx.fill();
		} else if (estilo === ESTILO_CABELLO.MELENA) {
			ctx.beginPath();
			ctx.roundRect(cx - radio * 1.2, cy - radio * 0.15, radio * 2.4, h * 0.39, radio * 0.45);
			ctx.fill();
		} else if (estilo === ESTILO_CABELLO.COLETA) {
			ctx.beginPath();
			ctx.ellipse(
				cx + vaiven * 0.6,
				cy + radio * 0.95,
				radio * 0.58,
				h * 0.29,
				vaiven * 0.06,
				0,
				Math.PI * 2
			);
			ctx.fill();
			ctx.fillStyle = this.paletaUniforme.acento;
			ctx.fillRect(cx - 3, cy + radio * 0.35, 6, 3.5);
		} else if (estilo === ESTILO_CABELLO.DOBLE_COLETA) {
			ctx.beginPath();
			ctx.ellipse(cx - radio * 1.25, cy + radio * 0.45 + vaiven * 0.3, radio * 0.42, h * 0.26, 0.24, 0, Math.PI * 2);
			ctx.ellipse(cx + radio * 1.25, cy + radio * 0.45 - vaiven * 0.3, radio * 0.42, h * 0.26, -0.24, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#e11d48";
			ctx.beginPath();
			ctx.arc(cx - radio * 0.95, cy - radio * 0.1, 2.6, 0, Math.PI * 2);
			ctx.arc(cx + radio * 0.95, cy - radio * 0.1, 2.6, 0, Math.PI * 2);
			ctx.fill();
		} else if (estilo === ESTILO_CABELLO.TRENZA) {
			const tx = cx + vaiven * 0.55;
			for (let i = 0; i < 4; i++) {
				ctx.beginPath();
				ctx.ellipse(tx, cy + radio * 0.7 + i * 5.4, radio * 0.36, 3.8, 0, 0, Math.PI * 2);
				ctx.fill();
			}
		}

		// 2. Rostro
		ctx.fillStyle = this.fisico.piel;
		ctx.beginPath();
		ctx.arc(cx, cy, radio, 0, Math.PI * 2);
		ctx.fill();

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.2;
		ctx.stroke();

		// 3. Cabello superior / espalda completa (sin calva al mirar arriba)
		if (estilo !== ESTILO_CABELLO.RAPADO) {
			ctx.fillStyle = colorCabello;
			if (esEspalda) {
				ctx.beginPath();
				ctx.arc(cx, cy, radio * 1.08, 0, Math.PI * 2);
				ctx.fill();
			} else {
				ctx.beginPath();
				ctx.arc(cx, cy - 1, radio * 1.06, Math.PI * 0.96, Math.PI * 2.04);
				ctx.fill();

				if (estilo !== ESTILO_CABELLO.CORTO) {
					ctx.beginPath();
					ctx.moveTo(cx - radio * 0.85, cy - radio * 0.15);
					ctx.lineTo(cx - radio * 0.45, cy + radio * 0.25);
					ctx.lineTo(cx, cy - radio * 0.05);
					ctx.lineTo(cx + radio * 0.45, cy + radio * 0.25);
					ctx.lineTo(cx + radio * 0.85, cy - radio * 0.15);
					ctx.closePath();
					ctx.fill();
				}
			}
		}

		// 4. Ojos solo si no está de espaldas
		if (!esEspalda) {
			let offsetX = 0;
			if (this.direccion === DIRECCION_PERSONAJE.IZQUIERDA) offsetX = -radio * 0.28;
			if (this.direccion === DIRECCION_PERSONAJE.DERECHA) offsetX = radio * 0.28;

			ctx.fillStyle = "#18181b";
			ctx.beginPath();
			ctx.arc(cx - radio * 0.32 + offsetX, cy + 1.5, 1.8, 0, Math.PI * 2);
			ctx.arc(cx + radio * 0.32 + offsetX, cy + 1.5, 1.8, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}
