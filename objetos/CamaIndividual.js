// Clase base para la creación de objetos
import { Element } from "../core/element.js";

export const TIPO_CAMA_INDIVIDUAL = Object.freeze({
	MADERA: "Madera",
	HIERRO: "Hierro",
	RUSTICA: "Rustica",
	MODERNA: "Moderna",
});

export const ESTILO_CAMA = Object.freeze({
	CLASICA: "clasica",
	ACOLCHADA: "acolchada",
	CABANA: "cabana",
	MINIMAL: "minimal",
});

export const ORIENTACION_CAMA = Object.freeze({
	NORTE: "norte", // Cabecera arriba (hacia muro norte)
	SUR: "sur",     // Cabecera abajo (hacia muro sur)
	OESTE: "oeste", // Cabecera izquierda (hacia muro oeste)
	ESTE: "este",   // Cabecera derecha (hacia muro este)
});

export const COLORES_CAMA_INDIVIDUAL = Object.freeze({
	[TIPO_CAMA_INDIVIDUAL.MADERA]: {
		marco: ["#6e472b", "#56351f", "#3f2616"],
		colchon: ["#e7e1d6", "#d6cfc2"],
		cobija: ["#4f6d7a", "#3c5560", "#2d424b"],
		almohada: "#f4f1ea",
	},
	[TIPO_CAMA_INDIVIDUAL.HIERRO]: {
		marco: ["#383e46", "#272b30", "#1a1d21"],
		colchon: ["#e6e8ec", "#d2d6dc"],
		cobija: ["#7b4b5a", "#603845", "#482833"],
		almohada: "#f2f3f5",
	},
	[TIPO_CAMA_INDIVIDUAL.RUSTICA]: {
		marco: ["#8b5a2b", "#6e451f", "#523215"],
		colchon: ["#dfd5c3", "#cbbd9f"],
		cobija: ["#9c6644", "#7f4f24", "#582f0e"],
		almohada: "#ede6d6",
	},
	[TIPO_CAMA_INDIVIDUAL.MODERNA]: {
		marco: ["#2f3542", "#222731", "#171a21"],
		colchon: ["#f1f2f6", "#dfe4ea"],
		cobija: ["#3b82f6", "#2563eb", "#1d4ed8"],
		almohada: "#ffffff",
	},
});

export class CamaIndividual extends Element {
	tipo = TIPO_CAMA_INDIVIDUAL.MADERA;
	estilo = ESTILO_CAMA.CLASICA;
	orientacion = ORIENTACION_CAMA.NORTE;
	paleta = COLORES_CAMA_INDIVIDUAL[TIPO_CAMA_INDIVIDUAL.MADERA];
	ocupada = false;
	colorDetalle = "#c8a45d";

	constructor(
		x,
		y,
		z,
		ancho,
		alto,
		colores = COLORES_CAMA_INDIVIDUAL[TIPO_CAMA_INDIVIDUAL.MADERA],
		tipo = TIPO_CAMA_INDIVIDUAL.MADERA,
		estilo = ESTILO_CAMA.CLASICA,
		orientacion = ORIENTACION_CAMA.NORTE,
		ocupada = false,
		colorDetalle = "#c8a45d"
	) {
		const paletaResuelta = CamaIndividual.#resolverPaleta(colores, tipo);
		const listaColores = [
			paletaResuelta.marco[0],
			paletaResuelta.colchon[0],
			paletaResuelta.cobija[0],
		];

		super(x, y, z, ancho, alto, listaColores);
		this.tipo = tipo;
		this.estilo = estilo;
		this.orientacion = orientacion;
		this.paleta = paletaResuelta;
		this.ocupada = Boolean(ocupada);
		this.colorDetalle = colorDetalle;
	}

	static #resolverPaleta(colores, tipo) {
		const base =
			COLORES_CAMA_INDIVIDUAL[tipo] ??
			COLORES_CAMA_INDIVIDUAL[TIPO_CAMA_INDIVIDUAL.MADERA];

		if (!colores) return base;
		if (!Array.isArray(colores) && typeof colores === "object") {
			return {
				marco: Array.isArray(colores.marco) && colores.marco.length ? colores.marco : base.marco,
				colchon: Array.isArray(colores.colchon) && colores.colchon.length ? colores.colchon : base.colchon,
				cobija: Array.isArray(colores.cobija) && colores.cobija.length ? colores.cobija : base.cobija,
				almohada: colores.almohada ?? base.almohada,
			};
		}
		if (Array.isArray(colores) && colores.length > 0) {
			return {
				...base,
				cobija: [colores[0], colores[1] ?? colores[0], colores[2] ?? colores[0]],
			};
		}
		return base;
	}

	setOrientacion(orientacion) {
		if (Object.values(ORIENTACION_CAMA).includes(orientacion)) {
			this.orientacion = orientacion;
		}
	}

	alternarOcupada() {
		this.ocupada = !this.ocupada;
	}

	dibujar(ctx) {
		if (!ctx || this.ancho <= 0 || this.alto <= 0) return;

		const { marco, colchon, cobija, almohada } = this.paleta;
		const cx = this.x + this.ancho / 2;
		const cy = this.y + this.alto / 2;

		let angulo = 0;
		let localW = this.ancho;
		let localH = this.alto;

		switch (this.orientacion) {
			case ORIENTACION_CAMA.SUR:
				angulo = Math.PI;
				break;
			case ORIENTACION_CAMA.OESTE:
				angulo = -Math.PI / 2;
				localW = this.alto;
				localH = this.ancho;
				break;
			case ORIENTACION_CAMA.ESTE:
				angulo = Math.PI / 2;
				localW = this.alto;
				localH = this.ancho;
				break;
			case ORIENTACION_CAMA.NORTE:
			default:
				angulo = 0;
				break;
		}

		const x = -localW / 2;
		const y = -localH / 2;

		const grosorMarco = Math.max(4, Math.min(localW, localH) * 0.08);
		const altoCabecera = Math.max(10, localH * 0.14);
		const altoPie = Math.max(5, localH * 0.06);

		ctx.save();
		ctx.translate(cx, cy);
		ctx.rotate(angulo);

		// Sombra suave en el piso
		ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
		ctx.fillRect(x + 3, y + 4, localW, localH);

		// Base / estructura del marco
		ctx.fillStyle = marco[0];
		ctx.fillRect(x, y, localW, localH);

		// Cabecera (arriba en orientación NORTE)
		ctx.fillStyle = marco[1] ?? marco[0];
		ctx.fillRect(x, y, localW, altoCabecera);

		// Piecera (abajo)
		ctx.fillStyle = marco[2] ?? marco[0];
		ctx.fillRect(x, y + localH - altoPie, localW, altoPie);

		// Área de colchón
		const colX = x + grosorMarco;
		const colY = y + altoCabecera;
		const colW = Math.max(1, localW - grosorMarco * 2);
		const colH = Math.max(1, localH - altoCabecera - altoPie);

		ctx.fillStyle = colchon[0];
		ctx.fillRect(colX, colY, colW, colH);

		// Almohada
		const almPadX = Math.max(4, colW * 0.14);
		const almPadY = Math.max(3, colH * 0.04);
		const almW = Math.max(8, colW - almPadX * 2);
		const almH = Math.max(10, colH * 0.2);

		ctx.fillStyle = almohada;
		ctx.fillRect(colX + almPadX, colY + almPadY, almW, almH);
		ctx.strokeStyle = "rgba(0, 0, 0, 0.22)";
		ctx.lineWidth = 1;
		ctx.strokeRect(colX + almPadX, colY + almPadY, almW, almH);

		// Cobija / edredón
		const cobY = colY + colH * 0.34;
		const cobH = Math.max(6, colY + colH - cobY);

		ctx.fillStyle = cobija[0];
		ctx.fillRect(colX, cobY, colW, cobH);

		// Doblez superior de la cobija
		const doblezH = Math.max(4, cobH * 0.16);
		ctx.fillStyle = cobija[1] ?? cobija[0];
		ctx.fillRect(colX, cobY, colW, doblezH);

		if (this.estilo === ESTILO_CAMA.ACOLCHADA) {
			ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
			ctx.lineWidth = 1;
			const filas = 3;
			for (let i = 1; i < filas; i++) {
				const ry = cobY + doblezH + ((cobH - doblezH) / filas) * i;
				ctx.beginPath();
				ctx.moveTo(colX + 3, ry);
				ctx.lineTo(colX + colW - 3, ry);
				ctx.stroke();
			}
		} else if (this.estilo === ESTILO_CAMA.CABANA) {
			ctx.fillStyle = cobija[2] ?? cobija[0];
			ctx.fillRect(colX, cobY + cobH - Math.max(5, cobH * 0.18), colW, Math.max(5, cobH * 0.18));
		}

		// Detalles según tipo de cama
		if (this.tipo === TIPO_CAMA_INDIVIDUAL.HIERRO) {
			ctx.fillStyle = this.colorDetalle;
			const r = Math.max(2, grosorMarco * 0.35);
			ctx.beginPath();
			ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
			ctx.arc(x + localW - r, y + r, r, 0, Math.PI * 2);
			ctx.fill();
		}

		// Contorno general
		ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
		ctx.lineWidth = 1.5;
		ctx.strokeRect(x, y, localW, localH);

		ctx.restore();
	}
}
