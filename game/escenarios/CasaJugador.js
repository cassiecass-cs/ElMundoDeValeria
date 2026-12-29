import {
	PisoMadera,
	TIPO_MADERA,
	ACABADO_MADERA,
	ORIENTACION_PISO,
	COLORES_MADERA,
} from "../../piso/PisoMadera.js";

import {
	ParedAdobe,
	TIPO_ADOBE,
	ACABADO_ADOBE,
	APAREJO_ADOBE,
	COLORES_ADOBE,
} from "../../pared/ParedAdobe.js";

import {
	PuertaMadera,
	TIPO_PUERTA_MADERA,
	ESTILO_PUERTA,
	APERTURA_PUERTA,
	ORIENTACION_PUERTA,
	COLORES_PUERTA_MADERA,
} from "../../puerta/PuertaMadera.js";

import {
	CamaIndividual,
	TIPO_CAMA_INDIVIDUAL,
	ESTILO_CAMA,
	ORIENTACION_CAMA,
	COLORES_CAMA_INDIVIDUAL,
} from "../../objetos/CamaIndividual.js";

import {
	Alfombra,
	TIPO_ALFOMBRA,
	ESTILO_ALFOMBRA,
	COLORES_ALFOMBRA,
} from "../../objetos/Alfombra.js";

import {
	VentanaLuz,
	TIPO_VENTANA,
	ESTILO_VENTANA,
	COLORES_VENTANA,
} from "../../objetos/VentanaLuz.js";

import {
	BuroPecera,
	TIPO_BURO_PECES,
	ESTILO_BURO_PECES,
	COLORES_BURO_PECES,
} from "../../objetos/BuroPecera.js";

import {
	Cofre,
	TIPO_COFRE,
	ESTADO_COFRE,
	COLORES_COFRE,
} from "../../objetos/Cofre.js";

import {
	MesaEscritorio,
	TIPO_ESCRITORIO,
	ESTILO_ESCRITORIO,
	COLORES_ESCRITORIO,
} from "../../objetos/MesaEscritorio.js";

import { Lapiz, TIPO_LAPIZ, COLORES_LAPIZ } from "../../objetos/Lapiz.js";
import { Diario, TIPO_DIARIO, COLORES_DIARIO } from "../../objetos/Diario.js";
import { Pluma, TIPO_PLUMA, COLORES_PLUMA } from "../../objetos/Pluma.js";
import { Celular, TIPO_CELULAR, COLORES_CELULAR } from "../../objetos/Celular.js";

import {
	Gato,
	TIPO_GATO,
	ESTADO_GATO,
	COLORES_GATO,
} from "../../animales/Gato.js";

import {
	Jugador,
	CAPACIDAD_MANOS,
	CAPACIDAD_BOLSILLOS,
	CAPACIDAD_MOCHILA,
	SEXO_ESTUDIANTE,
	ESTILO_UNIFORME,
	ESTILO_CABELLO,
	TONOS_PIEL,
	COLORES_CABELLO,
	COLORES_UNIFORME,
	hidratarObjeto,
	serializarObjeto,
} from "../jugador/Jugador.js";

const CAPACIDAD_COFRE = 20;
const CLAVES_STORAGE_DEFAULT = Object.freeze({
	cofre: "motor2d_cofre_casa_jugador_v1",
	inventario: "motor2d_inventario_jugador_v1",
	progreso: "motor2d_progreso_jugador_v1",
	historia: "motor2d_historia_v1",
	dialogos: "motor2d_dialogos_v1",
});

const LINEAS_INICIO_HISTORIA = Object.freeze([
	{
		hablante: "Valeria",
		texto: "¡Ay no! Se me está haciendo tarde para ir a la escuela...",
	},
	{
		hablante: "Valeria",
		texto: "Tengo la casa hecha un desastre. Tengo que tener todo arreglado antes de entrar a clases.",
	},
	{
		hablante: "Objetivo",
		texto: "Recoge lo tirado [G], lleva solo lo necesario y guarda en el cofre [F] lo que no te vas a llevar.",
	},
]);

export class CasaJugador {
	nombre = "Casa del Jugador";
	canvas;
	onSalirPuerta;

	modoEntorno = "debug";
	clavesStorage = { ...CLAVES_STORAGE_DEFAULT };

	progreso = {
		casaOrdenada: false,
		objetosRecogidosIds: [],
		prologoCompletado: false,
	};
	historia = {
		capitulo: "manana_escuela",
		completada: false,
	};
	dialogosVistos = [];

	// Panel de diálogos iniciales
	indiceDialogoActual = 0;
	panelDialogoAbierto = false;
	botonSiguienteDialogo = { x: 0, y: 0, ancho: 132, alto: 34 };
	botonSaltarDialogo = { x: 0, y: 0, ancho: 96, alto: 34 };

	margenExterior = 16;
	grosorMuro = 64;

	cuartoX = 0;
	cuartoY = 0;
	cuartoAncho = 0;
	cuartoAlto = 0;

	pisoX = 0;
	pisoY = 0;
	pisoAncho = 0;
	pisoAlto = 0;

	escena = [];
	murosSolidos = [];
	mueblesSolidos = [];
	objetosEnCuarto = [];
	teclasActivas = new Set();

	puerta = null;
	cama = null;
	cofre = null;
	gato = null;
	jugador = null;
	paredSur = null;

	salidaDisparada = false;

	cofreSlots = Array(CAPACIDAD_COFRE).fill(null);
	panelAbierto = null; // null | "cofre" | "inventario"
	destinoTransferencia = "mochila"; // "mochila" | "bolsillos" | "manos"
	slotAreas = [];
	botonCerrarPanel = { x: 0, y: 0, ancho: 28, alto: 28 };
	botonTabMochila = { x: 0, y: 0, ancho: 104, alto: 26 };
	botonTabBolsillos = { x: 0, y: 0, ancho: 104, alto: 26 };
	botonTabManos = { x: 0, y: 0, ancho: 104, alto: 26 };
	botonDepositarTodo = { x: 0, y: 0, ancho: 148, alto: 26 };

	cercaDeCama = false;
	cercaDeCofre = false;
	objetoCercano = null;
	faseSueno = "ninguno"; // "ninguno" | "dialogo" | "oscureciendo" | "durmiendo" | "aclarando"
	opacidadNegro = 0;
	tiempoDurmiendo = 0;
	duracionSueno = 1.6;
	mensajeEstado = "";
	tiempoMensaje = 0;

	botonDormirRect = { x: 0, y: 0, ancho: 118, alto: 32 };
	botonCofreRect = { x: 0, y: 0, ancho: 126, alto: 32 };
	botonRecogerRect = { x: 0, y: 0, ancho: 146, alto: 32 };
	botonSiRect = { x: 0, y: 0, ancho: 92, alto: 34 };
	botonNoRect = { x: 0, y: 0, ancho: 92, alto: 34 };

	constructor(canvas, opciones = {}) {
		this.canvas = canvas;
		this.onSalirPuerta =
			typeof opciones.onSalirPuerta === "function" ? opciones.onSalirPuerta : null;

		this.modoEntorno = opciones.modoEntorno ?? "debug";
		this.clavesStorage = {
			...CLAVES_STORAGE_DEFAULT,
			...(opciones.clavesStorage ?? {}),
		};

		this.#cargarEstadoNarrativoDesdeStorage();
		this.#cargarCofreDesdeStorage();
		this.#construirEscenario(opciones.jugador ?? opciones.estudiante ?? null);
		this.#cargarInventarioDesdeStorage();
		this.#aplicarObjetosRecogidosPersistidos();
		this.#inicializarPanelDialogos();
	}

	#leerJSONStorage(clave, fallback) {
		try {
			const raw = localStorage.getItem(clave);
			if (!raw) return fallback;
			return JSON.parse(raw);
		} catch {
			return fallback;
		}
	}

	#escribirJSONStorage(clave, valor) {
		try {
			localStorage.setItem(clave, JSON.stringify(valor));
		} catch {
			// Ignorar errores de cuota o modo privado
		}
	}

	#inicializarPanelDialogos() {
		const yaVisto =
			this.dialogosVistos.includes("inicio_escuela") ||
			Boolean(this.progreso?.prologoCompletado) ||
			Boolean(this.historia?.completada);

		this.panelDialogoAbierto = !yaVisto;
		this.indiceDialogoActual = 0;
	}

	avanzarDialogoInicio() {
		if (!this.panelDialogoAbierto) return;
		if (this.indiceDialogoActual + 1 < LINEAS_INICIO_HISTORIA.length) {
			this.indiceDialogoActual += 1;
		} else {
			this.cerrarDialogoInicio();
		}
	}

	cerrarDialogoInicio() {
		this.panelDialogoAbierto = false;
		if (!this.dialogosVistos.includes("inicio_escuela")) {
			this.dialogosVistos.push("inicio_escuela");
		}
		this.progreso.prologoCompletado = true;
		this.guardarEstadoNarrativoEnStorage();
	}

	reiniciarHistoriaYObjetos() {
		this.progreso = {
			casaOrdenada: false,
			objetosRecogidosIds: [],
			prologoCompletado: false,
		};
		this.historia = {
			capitulo: "manana_escuela",
			completada: false,
		};
		this.dialogosVistos = [];
		this.salidaDisparada = false;
		this.panelAbierto = null;

		// Reconstruir escena limpia sin depender de storage
		const jugadorRef = this.jugador;
		this.#construirEscenario(jugadorRef);
		this.#inicializarPanelDialogos();
	}

	#cargarCofreDesdeStorage() {
		const parsed = this.#leerJSONStorage(this.clavesStorage.cofre, null);
		if (Array.isArray(parsed)) {
			this.cofreSlots = Array.from({ length: CAPACIDAD_COFRE }, (_, i) =>
				parsed[i] ? hidratarObjeto(parsed[i]) : null
			);
		}
	}

	#guardarCofreEnStorage() {
		this.#escribirJSONStorage(
			this.clavesStorage.cofre,
			this.cofreSlots.map(serializarObjeto)
		);
	}

	#cargarInventarioDesdeStorage() {
		if (!this.jugador) return;
		const parsed = this.#leerJSONStorage(this.clavesStorage.inventario, null);
		if (!parsed || typeof parsed !== "object") return;

		if (Array.isArray(parsed.manos)) {
			this.jugador.manos = Array.from({ length: CAPACIDAD_MANOS }, (_, i) =>
				parsed.manos[i] ? hidratarObjeto(parsed.manos[i]) : null
			);
		}
		if (Array.isArray(parsed.bolsillos)) {
			this.jugador.bolsillos = Array.from({ length: CAPACIDAD_BOLSILLOS }, (_, i) =>
				parsed.bolsillos[i] ? hidratarObjeto(parsed.bolsillos[i]) : null
			);
		}
		if (Array.isArray(parsed.mochila)) {
			this.jugador.mochila = Array.from({ length: CAPACIDAD_MOCHILA }, (_, i) =>
				parsed.mochila[i] ? hidratarObjeto(parsed.mochila[i]) : null
			);
		}
	}

	guardarInventarioEnStorage() {
		if (!this.jugador) return;
		this.#escribirJSONStorage(this.clavesStorage.inventario, {
			manos: this.jugador.manos.map(serializarObjeto),
			bolsillos: this.jugador.bolsillos.map(serializarObjeto),
			mochila: this.jugador.mochila.map(serializarObjeto),
		});
	}

	#cargarEstadoNarrativoDesdeStorage() {
		const prog = this.#leerJSONStorage(this.clavesStorage.progreso, null);
		const hist = this.#leerJSONStorage(this.clavesStorage.historia, null);
		const dial = this.#leerJSONStorage(this.clavesStorage.dialogos, null);

		if (prog && typeof prog === "object") {
			this.progreso = {
				casaOrdenada: Boolean(prog.casaOrdenada),
				objetosRecogidosIds: Array.isArray(prog.objetosRecogidosIds)
					? prog.objetosRecogidosIds
					: [],
				prologoCompletado: Boolean(prog.prologoCompletado),
			};
		}
		if (hist && typeof hist === "object") {
			this.historia = {
				capitulo: hist.capitulo ?? "manana_escuela",
				completada: Boolean(hist.completada),
			};
		}
		if (Array.isArray(dial)) {
			this.dialogosVistos = dial;
		}
	}

	guardarEstadoNarrativoEnStorage() {
		this.#escribirJSONStorage(this.clavesStorage.progreso, this.progreso);
		this.#escribirJSONStorage(this.clavesStorage.historia, this.historia);
		this.#escribirJSONStorage(this.clavesStorage.dialogos, this.dialogosVistos);
	}

	#aplicarObjetosRecogidosPersistidos() {
		const recogidos = new Set(this.progreso?.objetosRecogidosIds ?? []);
		if (this.progreso?.casaOrdenada || recogidos.size === 0) {
			if (this.progreso?.casaOrdenada) {
				this.objetosEnCuarto = [];
				this.escena = this.escena.filter(
					(el) => !["lapiz", "diario", "pluma", "celular"].includes(el?.id)
				);
			}
			return;
		}

		this.objetosEnCuarto = this.objetosEnCuarto.filter((obj) => !recogidos.has(obj.id));
		this.escena = this.escena.filter((el) => !recogidos.has(el?.id));
	}

	#evaluarYGuardarProgresoAutomatico() {
		const sinObjetosTirados = this.objetosEnCuarto.length === 0;
		const tieneAlgoEnCofre = this.cofreSlots.some(Boolean);

		if (sinObjetosTirados && tieneAlgoEnCofre && !this.progreso.casaOrdenada) {
			this.progreso.casaOrdenada = true;
			this.progreso.prologoCompletado = true;
			this.historia.completada = true;
			if (!this.dialogosVistos.includes("inicio_escuela")) {
				this.dialogosVistos.push("inicio_escuela");
			}
			this.#mostrarMensaje("¡Casa arreglada! Progreso guardado automáticamente.", 3.4);
		}

		this.guardarInventarioEnStorage();
		this.#guardarCofreEnStorage();
		this.guardarEstadoNarrativoEnStorage();
	}

	#mostrarMensaje(texto, segundos = 2.2) {
		this.mensajeEstado = texto;
		this.tiempoMensaje = segundos;
	}

	#construirEscenario(jugadorExistente) {
		const margenExterior = this.margenExterior;
		const grosorMuro = this.grosorMuro;

		this.cuartoAncho = Math.max(200, this.canvas.width - margenExterior * 2);
		this.cuartoAlto = Math.max(200, this.canvas.height - margenExterior * 2);

		this.cuartoX = margenExterior;
		this.cuartoY = margenExterior;

		this.pisoAncho = Math.max(80, this.cuartoAncho - grosorMuro * 2);
		this.pisoAlto = Math.max(80, this.cuartoAlto - grosorMuro * 2);

		this.pisoX = this.cuartoX + grosorMuro;
		this.pisoY = this.cuartoY + grosorMuro;

		const coloresPared = COLORES_ADOBE[TIPO_ADOBE.TRADICIONAL];
		const coloresPiso = COLORES_MADERA[TIPO_MADERA.ROBLE];

		const piso = new PisoMadera(
			this.pisoX,
			this.pisoY,
			0,
			this.pisoAncho,
			this.pisoAlto,
			coloresPiso,
			TIPO_MADERA.ROBLE,
			ACABADO_MADERA.SATINADO,
			6,
			ORIENTACION_PISO.HORIZONTAL,
			5
		);

		const paredNorte = new ParedAdobe(
			this.cuartoX,
			this.cuartoY,
			1,
			this.cuartoAncho,
			grosorMuro,
			coloresPared,
			TIPO_ADOBE.TRADICIONAL,
			ACABADO_ADOBE.RUSTICO,
			2,
			APAREJO_ADOBE.TRAVADO,
			8
		);

		this.paredSur = new ParedAdobe(
			this.cuartoX,
			this.pisoY + this.pisoAlto,
			1,
			this.cuartoAncho,
			grosorMuro,
			coloresPared,
			TIPO_ADOBE.TRADICIONAL,
			ACABADO_ADOBE.RUSTICO,
			2,
			APAREJO_ADOBE.TRAVADO,
			8
		);

		const paredOeste = new ParedAdobe(
			this.cuartoX,
			this.pisoY,
			1,
			grosorMuro,
			this.pisoAlto,
			coloresPared,
			TIPO_ADOBE.TRADICIONAL,
			ACABADO_ADOBE.RUSTICO,
			6,
			APAREJO_ADOBE.VERTICAL,
			2
		);

		const paredEste = new ParedAdobe(
			this.pisoX + this.pisoAncho,
			this.pisoY,
			1,
			grosorMuro,
			this.pisoAlto,
			coloresPared,
			TIPO_ADOBE.TRADICIONAL,
			ACABADO_ADOBE.RUSTICO,
			6,
			APAREJO_ADOBE.VERTICAL,
			2
		);

		const ventana = new VentanaLuz(
			this.cuartoX + this.cuartoAncho * 0.52,
			this.cuartoY + 12,
			0.5,
			108,
			40,
			COLORES_VENTANA[TIPO_VENTANA.DIURNA],
			TIPO_VENTANA.DIURNA,
			ESTILO_VENTANA.CLASICA,
			135
		);

		const alfombra = new Alfombra(
			this.pisoX + this.pisoAncho * 0.34,
			this.pisoY + this.pisoAlto * 0.45,
			0.8,
			190,
			115,
			COLORES_ALFOMBRA[TIPO_ALFOMBRA.PERSA],
			TIPO_ALFOMBRA.PERSA,
			ESTILO_ALFOMBRA.MEDALLON
		);

		this.cama = new CamaIndividual(
			this.pisoX + 16,
			this.pisoY + 12,
			1.5,
			76,
			128,
			COLORES_CAMA_INDIVIDUAL[TIPO_CAMA_INDIVIDUAL.MADERA],
			TIPO_CAMA_INDIVIDUAL.MADERA,
			ESTILO_CAMA.ACOLCHADA,
			ORIENTACION_CAMA.NORTE
		);

		const buroPecera = new BuroPecera(
			this.pisoX + 100,
			this.pisoY + 14,
			1.6,
			54,
			54,
			COLORES_BURO_PECES[TIPO_BURO_PECES.MADERA],
			TIPO_BURO_PECES.MADERA,
			ESTILO_BURO_PECES.PLANTADA
		);

		const escritorio = new MesaEscritorio(
			this.pisoX + this.pisoAncho - 128,
			this.pisoY + 14,
			1.6,
			112,
			54,
			COLORES_ESCRITORIO[TIPO_ESCRITORIO.MADERA],
			TIPO_ESCRITORIO.MADERA,
			ESTILO_ESCRITORIO.VELA
		);

		this.cofre = new Cofre(
			this.pisoX + 20,
			this.pisoY + this.pisoAlto - 54,
			1.7,
			58,
			40,
			COLORES_COFRE[TIPO_COFRE.MADERA],
			TIPO_COFRE.MADERA,
			ESTADO_COFRE.CERRADO
		);

		const lapiz = new Lapiz(
			this.pisoX + this.pisoAncho * 0.42,
			this.pisoY + this.pisoAlto * 0.56,
			1.1,
			28,
			28,
			COLORES_LAPIZ[TIPO_LAPIZ.GRAFITO],
			TIPO_LAPIZ.GRAFITO
		);
		const diario = new Diario(
			this.pisoX + 116,
			this.pisoY + 146,
			1.2,
			28,
			28,
			COLORES_DIARIO[TIPO_DIARIO.CLASICO],
			TIPO_DIARIO.CLASICO
		);
		const pluma = new Pluma(
			this.pisoX + this.pisoAncho - 96,
			this.pisoY + 76,
			1.7,
			28,
			28,
			COLORES_PLUMA[TIPO_PLUMA.TINTA_AZUL],
			TIPO_PLUMA.TINTA_AZUL
		);
		const celular = new Celular(
			this.pisoX + this.pisoAncho * 0.58,
			this.pisoY + this.pisoAlto * 0.48,
			1.1,
			28,
			28,
			COLORES_CELULAR[TIPO_CELULAR.SMARTPHONE],
			TIPO_CELULAR.SMARTPHONE
		);

		this.objetosEnCuarto = [lapiz, diario, pluma, celular];

		this.gato = new Gato(
			this.pisoX + this.pisoAncho * 0.68,
			this.pisoY + this.pisoAlto * 0.68,
			1.8,
			30,
			26,
			COLORES_GATO[TIPO_GATO.NARANJA],
			TIPO_GATO.NARANJA,
			ESTADO_GATO.SENTADO,
			"Michi",
			true
		);
		this.gato.setLimitesIA(
			this.pisoX + 6,
			this.pisoX + this.pisoAncho - 6,
			this.pisoY + 6,
			this.pisoY + this.pisoAlto - 6
		);

		const puertaAncho = 96;
		this.puerta = new PuertaMadera(
			this.cuartoX + this.cuartoAncho / 2 - puertaAncho / 2,
			this.pisoY + this.pisoAlto,
			2,
			puertaAncho,
			grosorMuro,
			COLORES_PUERTA_MADERA[TIPO_PUERTA_MADERA.CAOBA],
			TIPO_PUERTA_MADERA.CAOBA,
			ESTILO_PUERTA.TABLERO,
			APERTURA_PUERTA.CERRADA,
			"#3b2416",
			"#c8a45d",
			ORIENTACION_PUERTA.HORIZONTAL,
			true
		);

		if (jugadorExistente) {
			this.jugador = jugadorExistente;
			this.posicionarJugadorEnEntrada();
		} else {
			this.jugador = new Jugador(
				this.pisoX + this.pisoAncho * 0.5 - 19,
				this.pisoY + this.pisoAlto * 0.5 - 22,
				1.9,
				38,
				44,
				COLORES_UNIFORME[ESTILO_UNIFORME.FORMAL],
				SEXO_ESTUDIANTE.MUJER,
				ESTILO_UNIFORME.FORMAL,
				{
					piel: TONOS_PIEL.MEDIA,
					cabello: COLORES_CABELLO.CASTANO,
					estiloCabello: ESTILO_CABELLO.LARGO,
					estatura: 0.94,
				},
				"Valeria",
				9
			);
		}

		this.murosSolidos = [paredNorte, this.paredSur, paredOeste, paredEste];
		this.mueblesSolidos = [this.cama, buroPecera, escritorio, this.cofre];

		this.escena = [
			piso,
			ventana,
			alfombra,
			paredNorte,
			this.paredSur,
			paredOeste,
			paredEste,
			this.cama,
			buroPecera,
			escritorio,
			this.cofre,
			...this.objetosEnCuarto,
			this.gato,
			this.jugador,
			this.puerta,
		];
	}

	get estudiante() {
		return this.jugador;
	}

	set estudiante(valor) {
		this.jugador = valor;
	}

	posicionarJugadorEnEntrada() {
		if (!this.jugador || !this.puerta) return;
		this.jugador.x = this.puerta.x + this.puerta.ancho / 2 - this.jugador.ancho / 2;
		this.jugador.y = this.pisoY + this.pisoAlto - this.jugador.alto - 8;
		this.jugador.setVelocidadVector(0, 0);
	}

	recogerObjetoCercano() {
		if (
			!this.objetoCercano ||
			this.panelDialogoAbierto ||
			this.faseSueno !== "ninguno" ||
			this.panelAbierto !== null
		) {
			return false;
		}

		const huecoMochila = this.jugador.buscarHuecoLibre?.("mochila") ?? -1;
		if (huecoMochila === -1) {
			this.#mostrarMensaje("Mochila llena (10/10)");
			return false;
		}

		const obj = this.objetoCercano;
		this.jugador.mochila[huecoMochila] = obj;
		this.objetosEnCuarto = this.objetosEnCuarto.filter((item) => item !== obj);
		this.escena = this.escena.filter((item) => item !== obj);
		this.objetoCercano = null;

		if (!this.progreso.objetosRecogidosIds.includes(obj.id)) {
			this.progreso.objetosRecogidosIds.push(obj.id);
		}

		this.#evaluarYGuardarProgresoAutomatico();
		this.#mostrarMensaje(`${obj.nombre} guardado en la mochila`);
		return true;
	}

	abrirPanelCofre() {
		if (this.panelDialogoAbierto || this.faseSueno !== "ninguno") return;
		this.teclasActivas.clear();
		this.jugador.setVelocidadVector(0, 0);
		this.panelAbierto = "cofre";
		this.cofre.estado = ESTADO_COFRE.ABIERTO;
	}

	cerrarPanel() {
		if (this.panelAbierto === "cofre" && this.cofre) {
			this.cofre.estado = ESTADO_COFRE.CERRADO;
		}
		this.panelAbierto = null;
	}

	depositarExtrasEnCofre() {
		if (this.panelAbierto !== "cofre" || !this.jugador) return;
		let movidos = 0;

		const zonas = ["mochila", "bolsillos", "manos"];
		for (const zona of zonas) {
			const cont = this.jugador.obtenerContenedor(zona);
			for (let i = 0; i < cont.length; i++) {
				const item = cont[i];
				if (!item) continue;
				// Conservar lo necesario para la escuela (lápiz y diario)
				if (item.id === "lapiz" || item.id === "diario") continue;
				const hueco = this.cofreSlots.findIndex((x) => x === null);
				if (hueco === -1) break;
				this.cofreSlots[hueco] = item;
				cont[i] = null;
				movidos += 1;
			}
		}

		if (movidos > 0) {
			this.#evaluarYGuardarProgresoAutomatico();
			this.#mostrarMensaje(`Guardaste ${movidos} objeto(s) extra en el cofre`);
		} else {
			this.#mostrarMensaje("No hay objetos extra para guardar");
		}
	}

	#transferirSlot(origen, indice) {
		const jugador = this.jugador;

		if (origen === "cofre") {
			const item = this.cofreSlots[indice];
			if (!item) return;
			const destino = this.destinoTransferencia;
			const hueco = jugador.buscarHuecoLibre(destino);
			if (hueco === -1) {
				this.#mostrarMensaje(
					destino === "manos"
						? "Manos llenas (2/2)"
						: destino === "bolsillos"
							? "Bolsillos llenos (4/4)"
							: "Mochila llena (10/10)"
				);
				return;
			}
			jugador.obtenerContenedor(destino)[hueco] = item;
			this.cofreSlots[indice] = null;
			this.#evaluarYGuardarProgresoAutomatico();
			return;
		}

		if (origen === "mochila" || origen === "bolsillos" || origen === "manos") {
			const contOrigen = jugador.obtenerContenedor(origen);
			const item = contOrigen[indice];
			if (!item) return;

			if (this.panelAbierto === "cofre") {
				const huecoCofre = this.cofreSlots.findIndex((x) => x === null);
				if (huecoCofre === -1) {
					this.#mostrarMensaje("Cofre lleno (20/20)");
					return;
				}
				this.cofreSlots[huecoCofre] = item;
				contOrigen[indice] = null;
				this.#evaluarYGuardarProgresoAutomatico();
				return;
			}

			const orden = ["mochila", "bolsillos", "manos"];
			const destino =
				this.destinoTransferencia === origen
					? orden[(orden.indexOf(origen) + 1) % orden.length]
					: this.destinoTransferencia;

			const contDestino = jugador.obtenerContenedor(destino);
			const huecoLibre = contDestino.findIndex((x) => x === null);

			if (huecoLibre !== -1) {
				contDestino[huecoLibre] = item;
				contOrigen[indice] = null;
			} else {
				contOrigen[indice] = contDestino[0];
				contDestino[0] = item;
			}
			this.#evaluarYGuardarProgresoAutomatico();
		}
	}

	abrirDialogoDormir() {
		if (this.panelDialogoAbierto || this.faseSueno !== "ninguno") return;
		this.panelAbierto = null;
		this.teclasActivas.clear();
		this.jugador.setVelocidadVector(0, 0);
		this.faseSueno = "dialogo";
	}

	confirmarDormir() {
		if (this.faseSueno !== "dialogo") return;
		this.faseSueno = "oscureciendo";
		this.jugador.estadoJuego = "bloqueado";
	}

	cancelarDormir() {
		if (this.faseSueno === "dialogo") {
			this.faseSueno = "ninguno";
			this.jugador.estadoJuego = "activo";
		}
	}

	#esPuntoEnRect(px, py, rect) {
		return (
			px >= rect.x &&
			px <= rect.x + rect.ancho &&
			py >= rect.y &&
			py <= rect.y + rect.alto
		);
	}

	#esPuntoEnElemento(px, py, el) {
		return px >= el.x && px <= el.x + el.ancho && py >= el.y && py <= el.y + el.alto;
	}

	#hayColisionAABB(a, b) {
		return (
			a.x < b.x + b.ancho &&
			a.x + a.ancho > b.x &&
			a.y < b.y + b.alto &&
			a.y + a.alto > b.y
		);
	}

	#obtenerHitboxJugador(x = this.jugador.x, y = this.jugador.y) {
		const w = this.jugador.ancho * 0.72;
		const h = this.jugador.alto * 0.42;
		return {
			x: x + (this.jugador.ancho - w) / 2,
			y: y + this.jugador.alto - h,
			ancho: w,
			alto: h,
		};
	}

	#estaDentroDelVanoPuerta(hitbox) {
		const dentroX =
			hitbox.x >= this.puerta.x + 4 &&
			hitbox.x + hitbox.ancho <= this.puerta.x + this.puerta.ancho - 4;
		const enMuroSur =
			hitbox.y + hitbox.alto >= this.paredSur.y - 2 &&
			hitbox.y <= this.paredSur.y + this.paredSur.alto + 2;
		return dentroX && enMuroSur;
	}

	#chocaConObstaculos(hitbox) {
		for (const mueble of this.mueblesSolidos) {
			if (this.#hayColisionAABB(hitbox, mueble)) {
				return true;
			}
		}

		for (const muro of this.murosSolidos) {
			if (!this.#hayColisionAABB(hitbox, muro)) continue;
			if (
				muro === this.paredSur &&
				this.puerta.estaAbierta() &&
				this.#estaDentroDelVanoPuerta(hitbox)
			) {
				continue;
			}
			return true;
		}

		if (!this.puerta.estaAbierta() && this.#hayColisionAABB(hitbox, this.puerta)) {
			return true;
		}

		return false;
	}

	#actualizarInteractivoCercano() {
		if (!this.jugador?.setInteractivoCercano) return;

		const cx = this.jugador.x + this.jugador.ancho / 2;
		const cy = this.jugador.y + this.jugador.alto / 2;

		const camaCx = this.cama.x + this.cama.ancho / 2;
		const camaCy = this.cama.y + this.cama.alto / 2;
		this.cercaDeCama = Math.hypot(cx - camaCx, cy - camaCy) <= 95;

		const cofreCx = this.cofre.x + this.cofre.ancho / 2;
		const cofreCy = this.cofre.y + this.cofre.alto / 2;
		this.cercaDeCofre = Math.hypot(cx - cofreCx, cy - cofreCy) <= 90;

		let objCercano = null;
		let distObj = 66;
		for (const obj of this.objetosEnCuarto) {
			const ox = obj.x + obj.ancho / 2;
			const oy = obj.y + obj.alto / 2;
			const d = Math.hypot(cx - ox, cy - oy);
			if (d <= distObj) {
				distObj = d;
				objCercano = obj;
			}
		}
		this.objetoCercano = objCercano;

		const candidatos = [
			...(objCercano ? [{ entidad: objCercano, etiqueta: "G", radio: 66 }] : []),
			{ entidad: this.cama, etiqueta: "R", radio: 95 },
			{ entidad: this.cofre, etiqueta: "F", radio: 90 },
			{ entidad: this.puerta, etiqueta: "E", radio: 68 },
			{ entidad: this.gato, etiqueta: "M", radio: 58 },
		];

		let mejor = null;
		let mejorDist = Infinity;

		for (const item of candidatos) {
			if (!item.entidad) continue;
			const ex = item.entidad.x + item.entidad.ancho / 2;
			const ey = item.entidad.y + item.entidad.alto / 2;
			const dist = Math.hypot(cx - ex, cy - ey);
			if (dist <= item.radio && dist < mejorDist) {
				mejorDist = dist;
				mejor = { etiqueta: item.etiqueta, entidad: item.entidad };
			}
		}

		this.jugador.setInteractivoCercano(mejor);
	}

	#actualizarMovimientoJugador(dt) {
		if (this.panelDialogoAbierto || this.faseSueno !== "ninguno" || this.panelAbierto !== null) {
			this.jugador.setVelocidadVector(0, 0);
			this.jugador.actualizarJuego(dt);
			return;
		}

		let dx = 0;
		let dy = 0;

		if (this.teclasActivas.has("w") || this.teclasActivas.has("arrowup")) dy -= 1;
		if (this.teclasActivas.has("s") || this.teclasActivas.has("arrowdown")) dy += 1;
		if (this.teclasActivas.has("a") || this.teclasActivas.has("arrowleft")) dx -= 1;
		if (this.teclasActivas.has("d") || this.teclasActivas.has("arrowright")) dx += 1;

		if (dx !== 0 && dy !== 0) {
			const inv = 1 / Math.SQRT2;
			dx *= inv;
			dy *= inv;
		}

		const vel = this.jugador.velocidad;
		this.jugador.setVelocidadVector(dx * vel, dy * vel);

		const nextX = this.jugador.x + this.jugador.vx * dt;
		const hitboxX = this.#obtenerHitboxJugador(nextX, this.jugador.y);
		if (!this.#chocaConObstaculos(hitboxX)) {
			this.jugador.x = nextX;
		}

		const nextY = this.jugador.y + this.jugador.vy * dt;
		const hitboxY = this.#obtenerHitboxJugador(this.jugador.x, nextY);
		if (!this.#chocaConObstaculos(hitboxY)) {
			this.jugador.y = nextY;
		}

		this.jugador.x = Math.max(
			this.cuartoX,
			Math.min(this.cuartoX + this.cuartoAncho - this.jugador.ancho, this.jugador.x)
		);
		this.jugador.y = Math.max(
			this.cuartoY,
			Math.min(this.cuartoY + this.cuartoAlto - this.jugador.alto, this.jugador.y)
		);

		this.jugador.actualizarJuego(dt);
		this.#actualizarInteractivoCercano();
	}

	#actualizarSueno(dt) {
		const d = Math.max(0, dt);

		if (this.tiempoMensaje > 0) {
			this.tiempoMensaje = Math.max(0, this.tiempoMensaje - d);
			if (this.tiempoMensaje === 0) {
				this.mensajeEstado = "";
			}
		}

		if (this.faseSueno === "oscureciendo") {
			this.opacidadNegro = Math.min(1, this.opacidadNegro + d * 2.2);
			if (this.opacidadNegro >= 1) {
				this.faseSueno = "durmiendo";
				this.tiempoDurmiendo = 0;
				this.jugador.dormir();
			}
		} else if (this.faseSueno === "durmiendo") {
			this.tiempoDurmiendo += d;
			if (this.tiempoDurmiendo >= this.duracionSueno) {
				this.jugador.despertar();
				this.faseSueno = "aclarando";
				this.#mostrarMensaje("Energía y vidas recuperadas al 100%", 3.0);
			}
		} else if (this.faseSueno === "aclarando") {
			this.opacidadNegro = Math.max(0, this.opacidadNegro - d * 1.8);
			if (this.opacidadNegro <= 0) {
				this.faseSueno = "ninguno";
			}
		}
	}

	#resolverColisionesGato(prevX, prevY) {
		this.gato.x = Math.max(
			this.pisoX,
			Math.min(this.pisoX + this.pisoAncho - this.gato.ancho, this.gato.x)
		);
		this.gato.y = Math.max(
			this.pisoY,
			Math.min(this.pisoY + this.pisoAlto - this.gato.alto, this.gato.y)
		);

		for (const mueble of this.mueblesSolidos) {
			if (this.#hayColisionAABB(this.gato, mueble)) {
				this.gato.x = prevX;
				this.gato.y = prevY;
				this.gato.setVelocidadVector(-this.gato.vx, -this.gato.vy);
				break;
			}
		}
	}

	manejarClick(px, py) {
		if (this.panelDialogoAbierto) {
			if (this.#esPuntoEnRect(px, py, this.botonSiguienteDialogo)) {
				this.avanzarDialogoInicio();
			} else if (this.#esPuntoEnRect(px, py, this.botonSaltarDialogo)) {
				this.cerrarDialogoInicio();
			}
			return;
		}

		if (this.faseSueno === "dialogo") {
			if (this.#esPuntoEnRect(px, py, this.botonSiRect)) {
				this.confirmarDormir();
			} else if (this.#esPuntoEnRect(px, py, this.botonNoRect)) {
				this.cancelarDormir();
			}
			return;
		}

		if (this.faseSueno !== "ninguno") return;

		if (this.panelAbierto !== null) {
			if (this.#esPuntoEnRect(px, py, this.botonCerrarPanel)) {
				this.cerrarPanel();
				return;
			}
			if (this.panelAbierto === "cofre" && this.#esPuntoEnRect(px, py, this.botonDepositarTodo)) {
				this.depositarExtrasEnCofre();
				return;
			}
			if (this.#esPuntoEnRect(px, py, this.botonTabMochila)) {
				this.destinoTransferencia = "mochila";
				return;
			}
			if (this.#esPuntoEnRect(px, py, this.botonTabBolsillos)) {
				this.destinoTransferencia = "bolsillos";
				return;
			}
			if (this.#esPuntoEnRect(px, py, this.botonTabManos)) {
				this.destinoTransferencia = "manos";
				return;
			}
			for (const slot of this.slotAreas) {
				if (this.#esPuntoEnRect(px, py, slot)) {
					this.#transferirSlot(slot.zona, slot.indice);
					return;
				}
			}
			return;
		}

		if (this.objetoCercano && this.#esPuntoEnRect(px, py, this.botonRecogerRect)) {
			this.recogerObjetoCercano();
			return;
		}

		if (this.cercaDeCama && this.#esPuntoEnRect(px, py, this.botonDormirRect)) {
			this.abrirDialogoDormir();
			return;
		}

		if (this.cercaDeCofre && this.#esPuntoEnRect(px, py, this.botonCofreRect)) {
			this.abrirPanelCofre();
			return;
		}

		if (this.#esPuntoEnElemento(px, py, this.cama) && this.cercaDeCama) {
			this.abrirDialogoDormir();
		} else if (this.#esPuntoEnElemento(px, py, this.cofre) && this.cercaDeCofre) {
			this.abrirPanelCofre();
		} else if (this.#esPuntoEnElemento(px, py, this.puerta)) {
			this.puerta.alternar(APERTURA_PUERTA.ABIERTA_DER);
		} else if (this.#esPuntoEnElemento(px, py, this.gato)) {
			this.gato.alternarDormir();
		}
	}

	manejarKeyDown(key) {
		const k = key.toLowerCase();

		if (this.panelDialogoAbierto) {
			if (k === "enter" || k === " " || k === "e") {
				this.avanzarDialogoInicio();
			} else if (k === "escape") {
				this.cerrarDialogoInicio();
			}
			return;
		}

		if (this.faseSueno === "dialogo") {
			if (k === "enter" || k === "y" || k === "s") {
				this.confirmarDormir();
			} else if (k === "escape" || k === "n") {
				this.cancelarDormir();
			}
			return;
		}

		if (this.faseSueno !== "ninguno") return;

		if (this.panelAbierto !== null) {
			if (k === "escape" || k === "f" || k === "i") {
				this.cerrarPanel();
			}
			return;
		}

		if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
			this.teclasActivas.add(k);
		}

		if (k === "g" && this.objetoCercano) {
			this.recogerObjetoCercano();
		} else if (k === "r" && this.cercaDeCama) {
			this.abrirDialogoDormir();
		} else if (k === "f" && this.cercaDeCofre) {
			this.abrirPanelCofre();
		} else if (k === "i") {
			this.panelAbierto = "inventario";
		} else if (k === "e") {
			this.puerta.alternar(APERTURA_PUERTA.ABIERTA_DER);
		} else if (k === "m") {
			this.gato.alternarDormir();
		}
	}

	manejarKeyUp(key) {
		this.teclasActivas.delete(key.toLowerCase());
	}

	limpiarEntradas() {
		this.teclasActivas.clear();
	}

	actualizar(dt) {
		this.#actualizarSueno(dt);
		this.#actualizarMovimientoJugador(dt);

		const gatoPrevX = this.gato.x;
		const gatoPrevY = this.gato.y;

		const ordenados = [...this.escena].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));

		for (const elemento of ordenados) {
			if (elemento !== this.jugador && typeof elemento.actualizar === "function") {
				elemento.actualizar(dt);
			}
			if (elemento === this.gato) {
				this.#resolverColisionesGato(gatoPrevX, gatoPrevY);
			}
		}

		if (!this.panelDialogoAbierto && this.faseSueno === "ninguno" && this.panelAbierto === null) {
			const hitbox = this.#obtenerHitboxJugador();
			const cruzoSalida =
				this.puerta.estaAbierta() &&
				hitbox.y + hitbox.alto >= this.paredSur.y + this.paredSur.alto * 0.65 &&
				hitbox.x + hitbox.ancho > this.puerta.x &&
				hitbox.x < this.puerta.x + this.puerta.ancho;

			if (cruzoSalida && !this.salidaDisparada) {
				this.salidaDisparada = true;
				this.#evaluarYGuardarProgresoAutomatico();
				this.onSalirPuerta?.("exterior", this.jugador);
			} else if (!this.puerta.estaAbierta() && this.puerta.progresoApertura < 0.2) {
				this.salidaDisparada = false;
			}
		}
	}

	#dibujarGrillaSlots(ctx, zona, items, cols, x, y, slotW, slotH, gap) {
		items.forEach((item, idx) => {
			const col = idx % cols;
			const fila = Math.floor(idx / cols);
			const sx = x + col * (slotW + gap);
			const sy = y + fila * (slotH + gap);

			this.slotAreas.push({ zona, indice: idx, x: sx, y: sy, ancho: slotW, alto: slotH });

			ctx.fillStyle = item ? "#1e293b" : "#0f172a";
			ctx.fillRect(sx, sy, slotW, slotH);
			ctx.strokeStyle = item ? "#94a3b8" : "#334155";
			ctx.lineWidth = 1.2;
			ctx.strokeRect(sx, sy, slotW, slotH);

			if (item) {
				if (typeof item.dibujarIcono === "function") {
					item.dibujarIcono(ctx, sx + 4, sy + 3, 26, slotH - 6);
					ctx.fillStyle = "#f8fafc";
					ctx.font = "bold 10px sans-serif";
					ctx.textAlign = "left";
					ctx.textBaseline = "middle";
					ctx.fillText(item.nombre, sx + 34, sy + slotH / 2);
				} else {
					ctx.fillStyle = "#f8fafc";
					ctx.font = "bold 10px sans-serif";
					ctx.textAlign = "center";
					ctx.textBaseline = "middle";
					ctx.fillText(String(item.nombre ?? item.id).slice(0, 11), sx + slotW / 2, sy + slotH / 2);
				}
			}
		});
	}

	#dibujarPanelAlmacenamiento(ctx) {
		this.slotAreas = [];
		const esCofre = this.panelAbierto === "cofre";

		const pw = Math.min(660, this.canvas.width - 48);
		const ph = Math.min(440, this.canvas.height - 48);
		const px = this.canvas.width / 2 - pw / 2;
		const py = this.canvas.height / 2 - ph / 2;

		ctx.save();
		ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
		ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

		ctx.fillStyle = "#0f172a";
		ctx.fillRect(px, py, pw, ph);
		ctx.strokeStyle = "#e2e8f0";
		ctx.lineWidth = 2;
		ctx.strokeRect(px, py, pw, ph);

		this.botonCerrarPanel = { x: px + pw - 38, y: py + 10, ancho: 28, alto: 28 };
		ctx.fillStyle = "#dc2626";
		ctx.fillRect(this.botonCerrarPanel.x, this.botonCerrarPanel.y, 28, 28);
		ctx.fillStyle = "#fff";
		ctx.font = "bold 14px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("X", this.botonCerrarPanel.x + 14, this.botonCerrarPanel.y + 14);

		ctx.textAlign = "left";
		ctx.fillStyle = "#f8fafc";
		ctx.font = "bold 15px sans-serif";
		const ocupadosCofre = this.cofreSlots.filter(Boolean).length;
		ctx.fillText(
			esCofre ? `Cofre (${ocupadosCofre}/${CAPACIDAD_COFRE})` : "Inventario de Valeria",
			px + 16,
			py + 24
		);

		const btnW = 94;
		const btnH = 26;
		this.botonTabMochila = { x: px + 215, y: py + 11, ancho: btnW, alto: btnH };
		this.botonTabBolsillos = { x: px + 315, y: py + 11, ancho: btnW, alto: btnH };
		this.botonTabManos = { x: px + 415, y: py + 11, ancho: btnW, alto: btnH };

		const tabs = [
			{ rect: this.botonTabMochila, id: "mochila", texto: "Mochila" },
			{ rect: this.botonTabBolsillos, id: "bolsillos", texto: "Bolsillos" },
			{ rect: this.botonTabManos, id: "manos", texto: "Manos" },
		];

		for (const tab of tabs) {
			ctx.fillStyle = this.destinoTransferencia === tab.id ? "#2563eb" : "#1e293b";
			ctx.fillRect(tab.rect.x, tab.rect.y, tab.rect.ancho, tab.rect.alto);
			ctx.fillStyle = "#fff";
			ctx.font = "bold 10px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(tab.texto, tab.rect.x + tab.rect.ancho / 2, tab.rect.y + tab.rect.alto / 2);
		}

		let cursorY = py + 52;

		if (esCofre) {
			this.botonDepositarTodo = { x: px + pw - 196, y: cursorY - 26, ancho: 180, alto: 22 };
			ctx.fillStyle = "#b45309";
			ctx.fillRect(
				this.botonDepositarTodo.x,
				this.botonDepositarTodo.y,
				this.botonDepositarTodo.ancho,
				this.botonDepositarTodo.alto
			);
			ctx.fillStyle = "#fff";
			ctx.font = "bold 10px sans-serif";
			ctx.textAlign = "center";
			ctx.fillText(
				"Guardar extras en cofre",
				this.botonDepositarTodo.x + this.botonDepositarTodo.ancho / 2,
				this.botonDepositarTodo.y + this.botonDepositarTodo.alto / 2
			);

			this.#dibujarGrillaSlots(ctx, "cofre", this.cofreSlots, 5, px + 16, cursorY, 116, 32, 8);
			cursorY += 4 * 40 + 14;
		}

		const ocupadosMochila = this.jugador.mochila.filter(Boolean).length;
		ctx.textAlign = "left";
		ctx.fillStyle = "#cbd5e1";
		ctx.font = "bold 12px sans-serif";
		ctx.fillText(`Mochila (${ocupadosMochila}/${CAPACIDAD_MOCHILA})`, px + 16, cursorY - 6);
		this.#dibujarGrillaSlots(ctx, "mochila", this.jugador.mochila, 5, px + 16, cursorY, 116, 32, 8);
		cursorY += 2 * 40 + 18;

		const ocupadosBolsillos = this.jugador.bolsillos.filter(Boolean).length;
		ctx.fillText(`Bolsillos (${ocupadosBolsillos}/${CAPACIDAD_BOLSILLOS})`, px + 16, cursorY - 6);
		this.#dibujarGrillaSlots(ctx, "bolsillos", this.jugador.bolsillos, 4, px + 16, cursorY, 144, 32, 10);
		cursorY += 48;

		const ocupadosManos = this.jugador.manos.filter(Boolean).length;
		ctx.fillText(`Manos (${ocupadosManos}/${CAPACIDAD_MANOS})`, px + 16, cursorY - 6);
		this.#dibujarGrillaSlots(ctx, "manos", this.jugador.manos, 2, px + 16, cursorY, 156, 34, 12);

		ctx.restore();
	}

	#dibujarPanelDialogoInicio(ctx) {
		const linea = LINEAS_INICIO_HISTORIA[this.indiceDialogoActual] ?? LINEAS_INICIO_HISTORIA[0];
		const pw = Math.min(620, this.canvas.width - 48);
		const ph = 148;
		const px = this.canvas.width / 2 - pw / 2;
		const py = this.canvas.height - ph - 22;

		ctx.save();
		ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
		ctx.fillRect(px, py, pw, ph);
		ctx.strokeStyle = "#38bdf8";
		ctx.lineWidth = 2;
		ctx.strokeRect(px, py, pw, ph);

		ctx.fillStyle = "#38bdf8";
		ctx.font = "bold 13px sans-serif";
		ctx.textAlign = "left";
		ctx.fillText(
			`${linea.hablante} (${this.indiceDialogoActual + 1}/${LINEAS_INICIO_HISTORIA.length})`,
			px + 18,
			py + 28
		);

		ctx.fillStyle = "#f8fafc";
		ctx.font = "14px sans-serif";
		ctx.fillText(linea.texto, px + 18, py + 62);

		const by = py + ph - 48;
		this.botonSiguienteDialogo = { x: px + pw - 150, y: by, ancho: 132, alto: 34 };
		this.botonSaltarDialogo = { x: px + pw - 258, y: by, ancho: 96, alto: 34 };

		ctx.fillStyle = "#334155";
		ctx.fillRect(
			this.botonSaltarDialogo.x,
			this.botonSaltarDialogo.y,
			this.botonSaltarDialogo.ancho,
			this.botonSaltarDialogo.alto
		);
		ctx.fillStyle = "#2563eb";
		ctx.fillRect(
			this.botonSiguienteDialogo.x,
			this.botonSiguienteDialogo.y,
			this.botonSiguienteDialogo.ancho,
			this.botonSiguienteDialogo.alto
		);

		ctx.fillStyle = "#fff";
		ctx.font = "bold 12px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(
			"Saltar [Esc]",
			this.botonSaltarDialogo.x + this.botonSaltarDialogo.ancho / 2,
			this.botonSaltarDialogo.y + this.botonSaltarDialogo.alto / 2
		);
		const esUltima = this.indiceDialogoActual + 1 >= LINEAS_INICIO_HISTORIA.length;
		ctx.fillText(
			esUltima ? "Empezar [Enter]" : "Siguiente [Enter]",
			this.botonSiguienteDialogo.x + this.botonSiguienteDialogo.ancho / 2,
			this.botonSiguienteDialogo.y + this.botonSiguienteDialogo.alto / 2
		);
		ctx.restore();
	}

	dibujar(ctx) {
		const ordenados = [...this.escena].sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
		for (const elemento of ordenados) {
			if (typeof elemento.dibujar === "function") {
				elemento.dibujar(ctx);
			}
		}

		if (
			!this.panelDialogoAbierto &&
			this.objetoCercano &&
			this.faseSueno === "ninguno" &&
			this.panelAbierto === null
		) {
			const bw = this.botonRecogerRect.ancho;
			const bh = this.botonRecogerRect.alto;
			const bx = Math.min(
				this.canvas.width - bw - 16,
				Math.max(16, this.objetoCercano.x + this.objetoCercano.ancho / 2 - bw / 2)
			);
			const by = Math.max(16, this.objetoCercano.y - bh - 8);
			this.botonRecogerRect = { x: bx, y: by, ancho: bw, alto: bh };

			ctx.save();
			ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
			ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = "#38bdf8";
			ctx.lineWidth = 1.5;
			ctx.strokeRect(bx, by, bw, bh);
			ctx.fillStyle = "#f8fafc";
			ctx.font = "bold 12px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(`Recoger ${this.objetoCercano.nombre} [G]`, bx + bw / 2, by + bh / 2);
			ctx.restore();
		}

		if (
			!this.panelDialogoAbierto &&
			this.cercaDeCama &&
			this.faseSueno === "ninguno" &&
			this.panelAbierto === null
		) {
			const bw = this.botonDormirRect.ancho;
			const bh = this.botonDormirRect.alto;
			const bx = Math.min(
				this.canvas.width - bw - 16,
				Math.max(16, this.cama.x + this.cama.ancho / 2 - bw / 2)
			);
			const by = Math.min(this.canvas.height - bh - 16, this.cama.y + this.cama.alto + 8);
			this.botonDormirRect = { x: bx, y: by, ancho: bw, alto: bh };

			ctx.save();
			ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
			ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = "#fbbf24";
			ctx.lineWidth = 1.5;
			ctx.strokeRect(bx, by, bw, bh);
			ctx.fillStyle = "#f8fafc";
			ctx.font = "bold 12px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("Dormir [R]", bx + bw / 2, by + bh / 2);
			ctx.restore();
		}

		if (
			!this.panelDialogoAbierto &&
			this.cercaDeCofre &&
			this.faseSueno === "ninguno" &&
			this.panelAbierto === null
		) {
			const bw = this.botonCofreRect.ancho;
			const bh = this.botonCofreRect.alto;
			const bx = Math.min(
				this.canvas.width - bw - 16,
				Math.max(16, this.cofre.x + this.cofre.ancho / 2 - bw / 2)
			);
			const by = Math.max(16, this.cofre.y - bh - 8);
			this.botonCofreRect = { x: bx, y: by, ancho: bw, alto: bh };

			ctx.save();
			ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
			ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = "#d97706";
			ctx.lineWidth = 1.5;
			ctx.strokeRect(bx, by, bw, bh);
			ctx.fillStyle = "#f8fafc";
			ctx.font = "bold 12px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("Abrir Cofre [F]", bx + bw / 2, by + bh / 2);
			ctx.restore();
		}

		if (this.mensajeEstado && this.faseSueno === "ninguno") {
			ctx.save();
			ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
			ctx.fillRect(this.canvas.width / 2 - 210, 24, 420, 30);
			ctx.strokeStyle = "#34d399";
			ctx.lineWidth = 1.5;
			ctx.strokeRect(this.canvas.width / 2 - 210, 24, 420, 30);
			ctx.fillStyle = "#ecfdf5";
			ctx.font = "bold 12px sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText(this.mensajeEstado, this.canvas.width / 2, 39);
			ctx.restore();
		}

		if (this.panelAbierto !== null) {
			this.#dibujarPanelAlmacenamiento(ctx);
		}

		if (this.panelDialogoAbierto) {
			this.#dibujarPanelDialogoInicio(ctx);
		}

		if (this.faseSueno === "dialogo") {
			const dw = 320;
			const dh = 136;
			const dx = this.canvas.width / 2 - dw / 2;
			const dy = this.canvas.height / 2 - dh / 2;

			ctx.save();
			ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
			ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

			ctx.fillStyle = "#0f172a";
			ctx.fillRect(dx, dy, dw, dh);
			ctx.strokeStyle = "#e2e8f0";
			ctx.lineWidth = 2;
			ctx.strokeRect(dx, dy, dw, dh);

			ctx.fillStyle = "#f8fafc";
			ctx.font = "bold 16px sans-serif";
			ctx.textAlign = "center";
			ctx.fillText("¿Deseas dormir?", this.canvas.width / 2, dy + 36);

			ctx.fillStyle = "#cbd5e1";
			ctx.font = "12px sans-serif";
			ctx.fillText("Recuperarás energía y vidas al 100%", this.canvas.width / 2, dy + 60);

			const bw = 92;
			const bh = 34;
			const gap = 22;
			const siX = this.canvas.width / 2 - bw - gap / 2;
			const noX = this.canvas.width / 2 + gap / 2;
			const by = dy + 82;

			this.botonSiRect = { x: siX, y: by, ancho: bw, alto: bh };
			this.botonNoRect = { x: noX, y: by, ancho: bw, alto: bh };

			ctx.fillStyle = "#16a34a";
			ctx.fillRect(siX, by, bw, bh);
			ctx.fillStyle = "#dc2626";
			ctx.fillRect(noX, by, bw, bh);

			ctx.fillStyle = "#ffffff";
			ctx.font = "bold 13px sans-serif";
			ctx.textBaseline = "middle";
			ctx.fillText("Sí [Enter]", siX + bw / 2, by + bh / 2);
			ctx.fillText("No [Esc]", noX + bw / 2, by + bh / 2);
			ctx.restore();
		}

		if (this.opacidadNegro > 0) {
			ctx.save();
			ctx.fillStyle = `rgba(0, 0, 0, ${this.opacidadNegro})`;
			ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

			if (this.faseSueno === "durmiendo" && this.opacidadNegro > 0.7) {
				ctx.fillStyle = "#f8fafc";
				ctx.font = "bold 18px sans-serif";
				ctx.textAlign = "center";
				ctx.fillText("Durmiendo...", this.canvas.width / 2, this.canvas.height / 2 - 10);
				ctx.font = "13px sans-serif";
				ctx.fillStyle = "#cbd5e1";
				ctx.fillText("Energía y vidas restauradas", this.canvas.width / 2, this.canvas.height / 2 + 16);
			}
			ctx.restore();
		}
	}
}
