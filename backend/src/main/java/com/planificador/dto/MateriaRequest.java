package com.planificador.dto;

public class MateriaRequest {

    private String nombre;
    private String profesor;
    private String link;
    private String color;

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getProfesor() { return profesor; }
    public void setProfesor(String profesor) { this.profesor = profesor; }
    public String getLink() { return link; }
    public void setLink(String link) { this.link = link; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
}
