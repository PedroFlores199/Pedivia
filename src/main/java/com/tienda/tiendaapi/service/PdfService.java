package com.tienda.tiendaapi.service;

import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.ColumnText;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfPageEventHelper;
import com.lowagie.text.pdf.PdfTemplate;
import com.lowagie.text.pdf.PdfWriter;
import com.tienda.tiendaapi.domain.Factura;
import com.tienda.tiendaapi.domain.LineaFactura;
import com.tienda.tiendaapi.domain.TipoIva;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PdfService {

    private static final Locale ES = Locale.of("es", "ES");
    private static final DateTimeFormatter FECHA = DateTimeFormatter.ofPattern("d 'de' MMMM 'de' yyyy", ES);

    private static final Color NEGRO = new Color(0x1A, 0x1A, 0x1A);
    private static final Color GRIS = new Color(0x6B, 0x6B, 0x6B);
    private static final Color LINEA = new Color(0xE3, 0xE3, 0xE3);
    private static final Color FONDO_LOGO = new Color(0xF2, 0xF0, 0xEB);

    private static final Font TITULO = fuente(24, Font.BOLD, NEGRO);
    private static final Font IMPORTE = fuente(15, Font.BOLD, NEGRO);
    private static final Font LOGO = fuente(15, Font.BOLD, NEGRO);
    private static final Font NORMAL = fuente(9.5f, Font.NORMAL, NEGRO);
    private static final Font NEGRITA = fuente(9.5f, Font.BOLD, NEGRO);
    private static final Font PEQUENA = fuente(8, Font.NORMAL, NEGRO);

    private final String emisorNombre;
    private final String emisorDireccion;
    private final String emisorEmail;
    private final String emisorNif;

    public PdfService(@Value("${tienda.emisor.nombre}") String emisorNombre,
                      @Value("${tienda.emisor.direccion}") String emisorDireccion,
                      @Value("${tienda.emisor.email}") String emisorEmail,
                      @Value("${tienda.emisor.nif}") String emisorNif) {
        this.emisorNombre = emisorNombre;
        this.emisorDireccion = emisorDireccion;
        this.emisorEmail = emisorEmail;
        this.emisorNif = emisorNif;
    }

    public byte[] generarFacturaPdf(Factura factura) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 50, 50, 50, 70);
            PdfWriter writer = PdfWriter.getInstance(document, baos);
            String pie = factura.getNumeroFactura() + " · " + euros(factura.getTotal());
            writer.setPageEvent(new PiePagina(pie));
            document.open();

            document.add(cabecera());
            document.add(datosFactura(factura));
            document.add(partes(factura));

            Paragraph importe = new Paragraph("Pedido pagado: " + euros(factura.getTotal()), IMPORTE);
            importe.setSpacingBefore(24);
            importe.setSpacingAfter(22);
            document.add(importe);

            document.add(lineas(factura));
            document.add(totales(factura));

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generando PDF", e);
        }
    }

    private PdfPTable cabecera() {
        PdfPTable tabla = new PdfPTable(new float[]{5, 1});
        tabla.setWidthPercentage(100);

        PdfPCell titulo = celda(new Phrase("Factura", TITULO));
        titulo.setVerticalAlignment(Element.ALIGN_TOP);
        tabla.addCell(titulo);

        PdfPCell logo = new PdfPCell(new Phrase(siglas(emisorNombre), LOGO));
        logo.setBorder(Rectangle.NO_BORDER);
        logo.setBackgroundColor(FONDO_LOGO);
        logo.setHorizontalAlignment(Element.ALIGN_CENTER);
        logo.setVerticalAlignment(Element.ALIGN_MIDDLE);
        logo.setFixedHeight(40);
        PdfPTable cajaLogo = new PdfPTable(1);
        cajaLogo.setTotalWidth(40);
        cajaLogo.setLockedWidth(true);
        cajaLogo.addCell(logo);
        PdfPCell contenedor = celda(null);
        contenedor.addElement(cajaLogo);
        contenedor.setHorizontalAlignment(Element.ALIGN_RIGHT);
        cajaLogo.setHorizontalAlignment(Element.ALIGN_RIGHT);
        tabla.addCell(contenedor);
        tabla.setSpacingAfter(14);
        return tabla;
    }

    private PdfPTable datosFactura(Factura factura) {
        PdfPTable tabla = new PdfPTable(new float[]{1.6f, 3});
        tabla.setWidthPercentage(60);
        tabla.setHorizontalAlignment(Element.ALIGN_LEFT);
        fila(tabla, "Número de factura", factura.getNumeroFactura(), true);
        fila(tabla, "Fecha de emisión", FECHA.format(factura.getFechaEmision()), false);
        if (factura.getPedido() != null) {
            fila(tabla, "Pedido", "nº " + factura.getPedido().getId(), false);
        }
        tabla.setSpacingAfter(22);
        return tabla;
    }

    private void fila(PdfPTable tabla, String etiqueta, String valor, boolean destacado) {
        PdfPCell izq = celda(new Phrase(etiqueta, NEGRITA));
        izq.setPaddingBottom(3);
        tabla.addCell(izq);
        PdfPCell der = celda(new Phrase(valor, destacado ? NEGRITA : NORMAL));
        der.setPaddingBottom(3);
        tabla.addCell(der);
    }

    private PdfPTable partes(Factura factura) {
        PdfPTable tabla = new PdfPTable(2);
        tabla.setWidthPercentage(100);
        tabla.addCell(bloque(emisorNombre, emisorDireccion, emisorEmail, "NIF " + emisorNif));
        tabla.addCell(bloque("Facturar a", factura.getNombreCliente() + "\n" + factura.getDireccionCliente(),
                factura.getEmailCliente(), "NIF " + factura.getNifCliente()));
        return tabla;
    }

    private PdfPCell bloque(String titulo, String direccion, String email, String nif) {
        PdfPCell celda = celda(null);
        Paragraph cabecera = new Paragraph(titulo, NEGRITA);
        cabecera.setSpacingAfter(4);
        celda.addElement(cabecera);
        Paragraph cuerpo = new Paragraph(15, direccion + "\n" + email + "\n" + nif, NORMAL);
        celda.addElement(cuerpo);
        return celda;
    }

    private PdfPTable lineas(Factura factura) {
        PdfPTable tabla = new PdfPTable(new float[]{6, 1, 2, 1.2f, 2});
        tabla.setWidthPercentage(100);
        tabla.setHeaderRows(1);
        String[] titulos = {"Descripción", "Cant.", "Precio unidad", "IVA", "Importe"};
        for (int i = 0; i < titulos.length; i++) {
            PdfPCell c = celda(new Phrase(titulos[i], PEQUENA));
            c.setHorizontalAlignment(i == 0 ? Element.ALIGN_LEFT : Element.ALIGN_RIGHT);
            c.setBorder(Rectangle.BOTTOM);
            c.setBorderColor(NEGRO);
            c.setBorderWidth(0.8f);
            c.setPaddingBottom(6);
            tabla.addCell(c);
        }
        for (LineaFactura lf : factura.getLineas()) {
            linea(tabla, lf.getNombreProducto(), Element.ALIGN_LEFT);
            linea(tabla, String.valueOf(lf.getCantidad()), Element.ALIGN_RIGHT);
            linea(tabla, euros(lf.getPrecioUnitario()), Element.ALIGN_RIGHT);
            linea(tabla, porcentaje(lf.getTipoIva()), Element.ALIGN_RIGHT);
            linea(tabla, euros(lf.getImporteBase()), Element.ALIGN_RIGHT);
        }
        tabla.setSpacingAfter(14);
        return tabla;
    }

    private void linea(PdfPTable tabla, String texto, int alineacion) {
        PdfPCell c = celda(new Phrase(texto, NORMAL));
        c.setHorizontalAlignment(alineacion);
        c.setBorder(Rectangle.BOTTOM);
        c.setBorderColor(LINEA);
        c.setPaddingTop(9);
        c.setPaddingBottom(11);
        tabla.addCell(c);
    }

    private PdfPTable totales(Factura factura) {
        PdfPTable tabla = new PdfPTable(new float[]{3, 1.4f});
        tabla.setWidthPercentage(50);
        tabla.setHorizontalAlignment(Element.ALIGN_RIGHT);
        total(tabla, "Base imponible", euros(factura.getTotalBase()), false);

        Map<TipoIva, BigDecimal[]> porTipo = new EnumMap<>(TipoIva.class);
        for (LineaFactura lf : factura.getLineas()) {
            BigDecimal[] suma = porTipo.computeIfAbsent(lf.getTipoIva(), t -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            suma[0] = suma[0].add(lf.getImporteBase());
            suma[1] = suma[1].add(lf.getImporteIva());
        }
        porTipo.forEach((tipo, suma) -> total(tabla,
                "IVA " + porcentaje(tipo) + " sobre " + euros(suma[0]), euros(suma[1]), false));

        total(tabla, "Total", euros(factura.getTotal()), true);
        return tabla;
    }

    private void total(PdfPTable tabla, String etiqueta, String valor, boolean destacado) {
        Font fuente = destacado ? NEGRITA : NORMAL;
        PdfPCell izq = celda(new Phrase(etiqueta, fuente));
        PdfPCell der = celda(new Phrase(valor, fuente));
        der.setHorizontalAlignment(Element.ALIGN_RIGHT);
        for (PdfPCell c : new PdfPCell[]{izq, der}) {
            c.setBorder(Rectangle.TOP);
            c.setBorderColor(LINEA);
            c.setPaddingTop(5);
            c.setPaddingBottom(6);
            tabla.addCell(c);
        }
    }

    private static PdfPCell celda(Phrase contenido) {
        PdfPCell c = contenido == null ? new PdfPCell() : new PdfPCell(contenido);
        c.setBorder(Rectangle.NO_BORDER);
        c.setPadding(0);
        return c;
    }

    private static Font fuente(float tamano, int estilo, Color color) {
        return FontFactory.getFont(FontFactory.HELVETICA, BaseFont.CP1252, tamano, estilo, color);
    }

    private static String euros(BigDecimal importe) {
        return NumberFormat.getCurrencyInstance(ES).format(importe).replace('\u202F', '\u00A0');
    }

    private static String porcentaje(TipoIva tipo) {
        return tipo.getPorcentaje().movePointRight(2).stripTrailingZeros().toPlainString() + "\u00A0%";
    }

    private static String siglas(String nombre) {
        return Arrays.stream(nombre.split("\\s+"))
                .filter(p -> !p.isEmpty() && Character.isLetter(p.charAt(0)))
                .limit(2)
                .map(p -> p.substring(0, 1).toUpperCase(ES))
                .collect(Collectors.joining());
    }

    private static class PiePagina extends PdfPageEventHelper {
        private final String texto;
        private PdfTemplate totalPaginas;

        PiePagina(String texto) {
            this.texto = texto;
        }

        @Override
        public void onOpenDocument(PdfWriter writer, Document document) {
            totalPaginas = writer.getDirectContent().createTemplate(30, 12);
        }

        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            PdfContentByte cb = writer.getDirectContent();
            float y = document.bottom() - 30;
            cb.setColorStroke(LINEA);
            cb.setLineWidth(0.6f);
            cb.moveTo(document.left(), y + 14);
            cb.lineTo(document.right(), y + 14);
            cb.stroke();
            ColumnText.showTextAligned(cb, Element.ALIGN_LEFT, new Phrase(texto, PEQUENA), document.left(), y, 0);
            String pagina = "Página " + writer.getPageNumber() + " de ";
            float ancho = PEQUENA.getCalculatedBaseFont(false).getWidthPoint(pagina, PEQUENA.getSize());
            float x = document.right() - 12 - ancho;
            ColumnText.showTextAligned(cb, Element.ALIGN_LEFT, new Phrase(pagina, PEQUENA), x, y, 0);
            cb.addTemplate(totalPaginas, x + ancho, y);
        }

        @Override
        public void onCloseDocument(PdfWriter writer, Document document) {
            ColumnText.showTextAligned(totalPaginas, Element.ALIGN_LEFT,
                    new Phrase(String.valueOf(writer.getPageNumber() - 1), PEQUENA), 0, 0, 0);
        }
    }
}
