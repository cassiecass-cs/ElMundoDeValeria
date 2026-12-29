// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_GATO = Object.freeze({
	NARANJA: "Naranja",
	NEGRO: "Negro",
	BLANCO: "Blanco",
	GRIS: "Gris",
	CALICO: "Calico",
	SIAMES: "Siames",
});

export const ESTADO_GATO = Object.freeze({
	REPOSO: "reposo",
	SENTADO: "sentado",
	CAMINANDO: "caminando",
	DURMIENDO: "durmiendo",
});

export const DIRECCION_GATO = Object.freeze({
	ARRIBA: "arriba",
	ABAJO: "abajo",
	IZQUIERDA: "izquierda",
	DERECHA: "derecha",
});

export const COLORES_GATO = Object.freeze({
	[TIPO_GATO.NARANJA]: {
		pelaje: ["#e07a38", "#c25e22", "#f4b183"],
		ojos: "#84cc16",
		nariz: "#f4a2a2",
		manchas: "#9c4716",
	},
	[TIPO_GATO.NEGRO]: {
		pelaje: ["#23272e", "#16191e", "#3b424d"],
		ojos: "#facc15",
		nariz: "#52525b",
		manchas: "#111317",
	},
	[TIPO_GATO.BLANCO]: {
		pelaje: ["#f3f4f6", "#e5e7eb", "#ffffff"],
		ojos: "#38bdf8",
		nariz: "#fda4af",
		manchas: "#d1d5db",
	},
	[TIPO_GATO.GRIS]: {
		pelaje: ["#6b7280", "#4b5563", "#9ca3af"],
		ojos: "#a3e635",
		nariz: "#e5a9b4",
		manchas: "#374151",
	},
	[TIPO_GATO.CALICO]: {
		pelaje: ["#f8fafc", "#e2e8f0", "#ffffff"],
		ojos: "#22c55e",
		nariz: "#fb7185",
		manchas: "#ea580c",
	},
	[TIPO_GATO.SIAMES]: {
		pelaje: ["#ede3d2", "#d8c7ad", "#f7f2e7"],
		ojos: "#0284c7",
		nariz: "#4a3525",
		manchas: "#3b2a1e",
	},
});

export class Gato extends Element {
	nombre = "Michi";
	tipo = TIPO_GATO.NARANJA;
	estado = ESTADO_GATO.REPOSO;
	direccion = DIRECCION_GATO.ABAJO;
	paleta = COLORES_GATO[TIPO_GATO.NARANJA];

	// Atributos y movimiento
	velocidad = 72;
	vx = 0;
	vy = 0;
	estaCaminando = false;
	tiempoAnimacion = 0;
	tiempoEstado = 0;
	duracionEstado = 2.5;
	iaActiva = true;
	limitesIA = null; // { minX, maxX, minY, maxY }

	constructor(
		x,
		y,
		z,
		ancho = 28,
		alto = 24,
		colores = COLORES_GATO[TIPO_GATO.NARANJA],
		tipo = TIPO_GATO.NARANJA,
		estado = ESTADO_GATO.REPOSO,
		nombre = "Michi",
		iaActiva = true
	) {
		const tipoResuelto = Object.values(TIPO_GATO).includes(tipo)
			? tipo
			: TIPO_GATO.NARANJA;

		const paletaResuelta = Gato.#resolverPaleta(colores, tipoResuelto);
		const listaColores = [...paletaResuelta.pelaje];

		super(x, y, z, ancho, alto, listaColores);

		this.tipo = tipoResuelto;
		this.paleta = paletaResuelta;
		this.nombre = nombre;
		this.iaActiva = Boolean(iaActiva);
		this.setEstado(estado);
	}

	static #resolverPaleta(colores, tipo) {
		const base = COLORES_GATO[tipo] ?? COLORES_GATO[TIPO_GATO.NARANJA];

		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				pelaje:
					Array.isArray(colores.pelaje) && colores.pelaje.length
						? colores.pelaje
						: base.pelaje,
				ojos: colores.ojos ?? base.ojos,
				nariz: colores.nariz ?? base.nariz,
				manchas: colores.manchas ?? base.manchas,
			};
		}
		if (Array.isArray(colores) && colores.length > 0) {
			return {
				...base,
				pelaje: [colores[0], colores[1] ?? colores[0], colores[2] ?? colores[0]],
			};
		}
		return base;
	}

	setLimitesIA(minX, maxX, minY, maxY) {
		this.limitesIA = { minX, maxX, minY, maxY };
	}

	setEstado(estado) {
		if (!Object.values(ESTADO_GATO).includes(estado)) return;
		this.estado = estado;
		this.tiempoEstado = 0;

		if (estado === ESTADO_GATO.CAMINANDO) {
			this.duracionEstado = 1.2 + Math.random() * 1.8;
			this.estaCaminando = true;
		} else {
			this.duracionEstado = estado === ESTADO_GATO.DURMIENDO ? 4 + Math.random() * 3 : 1.8 + Math.random() * 2.5;
			this.estaCaminando = false;
			this.vx = 0;
			this.vy = 0;
		}
	}

	setVelocidadVector(vx, vy) {
		this.vx = vx;
		this.vy = vy;
		this.estaCaminando = Math.hypot(vx, vy) > 1;
		this.estado = this.estaCaminando ? ESTADO_GATO.CAMINANDO : ESTADO_GATO.REPOSO;

		if (Math.abs(vx) > Math.abs(vy)) {
			if (vx > 0) this.direccion = DIRECCION_GATO.DERECHA;
			else if (vx < 0) this.direccion = DIRECCION_GATO.IZQUIERDA;
		} else if (Math.abs(vy) > 0) {
			if (vy > 0) this.direccion = DIRECCION_GATO.ABAJO;
			else if (vy < 0) this.direccion = DIRECCION_GATO.ARRIBA;
		}
	}

	alternarDormir() {
		if (this.estado === ESTADO_GATO.DURMIENDO) {
			this.setEstado(ESTADO_GATO.SENTADO);
		} else {
			this.setEstado(ESTADO_GATO.DURMIENDO);
		}
	}

	#elegirDireccionAleatoria() {
		const dirs = [
			DIRECCION_GATO.ARRIBA,
			DIRECCION_GATO.ABAJO,
			DIRECCION_GATO.IZQUIERDA,
			DIRECCION_GATO.DERECHA,
		];
		const dir = dirs[Math.floor(Math.random() * dirs.length)];
		this.direccion = dir;

		switch (dir) {
			case DIRECCION_GATO.ARRIBA:
				this.vx = 0;
				this.vy = -this.velocidad;
				break;
			case DIRECCION_GATO.ABAJO:
				this.vx = 0;
				this.vy = this.velocidad;
				break;
			case DIRECCION_GATO.IZQUIERDA:
				this.vx = -this.velocidad;
				this.vy = 0;
				break;
			case DIRECCION_GATO.DERECHA:
				this.vx = this.velocidad;
				this.vy = 0;
				break;
		}
	}

	actualizar(dt = 0.016) {
		const d = Math.max(0, dt);
		this.tiempoAnimacion += d * (this.estaCaminando ? 10 : 3);
		this.tiempoEstado += d;

		if (this.iaActiva && this.tiempoEstado >= this.duracionEstado) {
			const roll = Math.random();
			if (roll < 0.45) {
				this.setEstado(ESTADO_GATO.CAMINANDO);
				this.#elegirDireccionAleatoria();
			} else if (roll < 0.75) {
				this.setEstado(ESTADO_GATO.SENTADO);
			} else if (roll < 0.9) {
				this.setEstado(ESTADO_GATO.REPOSO);
			} else {
				this.setEstado(ESTADO_GATO.DURMIENDO);
			}
		}

		if (this.estaCaminando) {
			const nextX = this.x + this.vx * d;
			const nextY = this.y + this.vy * d;

			if (this.limitesIA) {
				let reboto = false;
				if (nextX < this.limitesIA.minX || nextX + this.ancho > this.limitesIA.maxX) {
					this.vx *= -1;
					reboto = true;
				}
				if (nextY < this.limitesIA.minY || nextY + this.alto > this.limitesIA.maxY) {
					this.vy *= -1;
					reboto = true;
				}
				if (reboto) {
					this.setVelocidadVector(this.vx, this.vy);
				}
			}

			this.x += this.vx * d;
			this.y += this.vy * d;
		}
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { pelaje, ojos, nariz, manchas } = this.paleta;
		const base = pelaje[0];
		const sombra = pelaje[1] ?? base;
		const luz = pelaje[2] ?? base;

		const cx = this.x + this.ancho / 2;
		const cy = this.y + this.alto / 2;
		const esEspalda = this.direccion === DIRECCION_GATO.ARRIBA;
		const fasePaso = this.estaCaminando ? Math.sin(this.tiempoAnimacion) : 0;
		const colaAngulo = Math.sin(this.tiempoAnimacion * (this.estaCaminando ? 1.2 : 0.6)) * 0.45;

		ctx.save();
		ctx.translate(cx, cy);

		// Sombra en el piso
		ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
		ctx.beginPath();
		ctx.ellipse(0, this.alto * 0.36, this.ancho * 0.42, this.alto * 0.16, 0, 0, Math.PI * 2);
		ctx.fill();

		// Cola animada
		this.#dibujarCola(ctx, sombra, colaAngulo);

		if (this.estado === ESTADO_GATO.DURMIENDO) {
			this.#dibujarDormido(ctx, base, sombra, manchas);
			ctx.restore();
			return;
		}

		// Patas
		this.#dibujarPatas(ctx, sombra, fasePaso);

		// Cuerpo
		const cuerpoY = this.estado === ESTADO_GATO.SENTADO ? 3 : 1;
		ctx.fillStyle = base;
		ctx.beginPath();
		ctx.ellipse(0, cuerpoY, this.ancho * 0.34, this.alto * 0.26, 0, 0, Math.PI * 2);
		ctx.fill();

		// Manchas decorativas para calico / siamés / atigrado
		if (this.tipo === TIPO_GATO.CALICO || this.tipo === TIPO_GATO.NARANJA) {
			ctx.fillStyle = manchas;
			ctx.beginPath();
			ctx.ellipse(-this.ancho * 0.1, cuerpoY, this.ancho * 0.12, this.alto * 0.09, 0.3, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.2;
		ctx.stroke();

		// Cabeza
		const cabY = this.estado === ESTADO_GATO.SENTADO ? -this.alto * 0.24 : -this.alto * 0.18;
		const radioCab = Math.min(this.ancho, this.alto) * 0.34;
		this.#dibujarCabeza(ctx, 0, cabY, radioCab, base, luz, manchas, ojos, nariz, esEspalda);

		ctx.restore();
	}

	#dibujarCola(ctx, colorCola, angulo) {
		ctx.save();
		ctx.translate(0, this.alto * 0.16);
		ctx.rotate(angulo);
		ctx.strokeStyle = colorCola;
		ctx.lineWidth = Math.max(3, this.ancho * 0.12);
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.quadraticCurveTo(this.ancho * 0.35, -this.alto * 0.15, this.ancho * 0.45, -this.alto * 0.42);
		ctx.stroke();
		ctx.restore();
	}

	#dibujarPatas(ctx, colorPata, fasePaso) {
		const offset = fasePaso * 3.5;
		const yBase = this.alto * 0.22;

		ctx.fillStyle = colorPata;
		ctx.fillRect(-this.ancho * 0.24, yBase + offset * 0.4, 5, 6);
		ctx.fillRect(this.ancho * 0.1, yBase - offset * 0.4, 5, 6);
	}

	#dibujarDormido(ctx, base, sombra, manchas) {
		ctx.fillStyle = base;
		ctx.beginPath();
		ctx.ellipse(0, 2, this.ancho * 0.42, this.alto * 0.28, 0, 0, Math.PI * 2);
		ctx.fill();

		if (this.tipo === TIPO_GATO.CALICO) {
			ctx.fillStyle = manchas;
			ctx.beginPath();
			ctx.arc(-4, 0, 5, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.2;
		ctx.stroke();

		// Orejas pequeñas acurrucadas
		ctx.fillStyle = sombra;
		ctx.beginPath();
		ctx.moveTo(-10, -4);
		ctx.lineTo(-6, -11);
		ctx.lineTo(-2, -4);
		ctx.closePath();
		ctx.fill();

		// "Zzz" flotante
		const zOffset = (this.tiempoAnimacion * 2) % 8;
		ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
		ctx.font = "bold 9px sans-serif";
		ctx.fillText("z", this.ancho * 0.28, -this.alto * 0.25 - zOffset);
	}

	#dibujarCabeza(ctx, cx, cy, radio, base, luz, manchas, ojos, nariz, esEspalda) {
		// Orejas
		ctx.fillStyle = this.tipo === TIPO_GATO.SIAMES ? manchas : base;
		ctx.beginPath();
		ctx.moveTo(cx - radio * 0.9, cy - radio * 0.2);
		ctx.lineTo(cx - radio * 0.65, cy - radio * 1.25);
		ctx.lineTo(cx - radio * 0.1, cy - radio * 0.75);
		ctx.closePath();
		ctx.fill();

		ctx.beginPath();
		ctx.moveTo(cx + radio * 0.9, cy - radio * 0.2);
		ctx.lineTo(cx + radio * 0.65, cy - radio * 1.25);
		ctx.lineTo(cx + radio * 0.1, cy - radio * 0.75);
		ctx.closePath();
		ctx.fill();

		// Cabeza
		ctx.fillStyle = base;
		ctx.beginPath();
		ctx.arc(cx, cy, radio, 0, Math.PI * 2);
		ctx.fill();

		if (this.tipo === TIPO_GATO.SIAMES) {
			ctx.fillStyle = manchas;
			ctx.beginPath();
			ctx.arc(cx, cy + radio * 0.15, radio * 0.55, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
		ctx.lineWidth = 1.2;
		ctx.stroke();

		if (esEspalda) return;

		// Desplazamiento lateral de ojos según dirección
		let offsetX = 0;
		if (this.direccion === DIRECCION_GATO.IZQUIERDA) offsetX = -radio * 0.25;
		if (this.direccion === DIRECCION_GATO.DERECHA) offsetX = radio * 0.25;

		// Ojos
		ctx.fillStyle = ojos;
		ctx.beginPath();
		ctx.arc(cx - radio * 0.35 + offsetX, cy - 1, 2.2, 0, Math.PI * 2);
		ctx.arc(cx + radio * 0.35 + offsetX, cy - 1, 2.2, 0, Math.PI * 2);
		ctx.fill();

		// Nariz
		ctx.fillStyle = nariz;
		ctx.beginPath();
		ctx.arc(cx + offsetX, cy + 2.2, 1.5, 0, Math.PI * 2);
		ctx.fill();

		// Bigotes
		ctx.strokeStyle = luz;
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(cx - radio * 0.4 + offsetX, cy + 2);
		ctx.lineTo(cx - radio * 1.15 + offsetX, cy + 1);
		ctx.moveTo(cx + radio * 0.4 + offsetX, cy + 2);
		ctx.lineTo(cx + radio * 1.15 + offsetX, cy + 1);
		ctx.stroke();
	}
}
