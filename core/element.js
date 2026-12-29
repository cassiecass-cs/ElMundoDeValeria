
/*
	class Element:
 		Esta clase sirve como base para todos los futuros elementos
 		del juego.

	Desarrollada por Cassie Cass 2026

*/


export class Element{

	x = 0;
	y = 0;
	z = 0;
	ancho = 0;
	alto = 0;
	colores = [];

	constructor(x,y,z,ancho,alto,colores){
		this.x = x;
		this.y = y;
		this.z = z;
		this.ancho = ancho;
		this.alto = alto;
		this.colores = colores;
	}
	
}
