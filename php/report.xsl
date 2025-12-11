<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" indent="yes" encoding="UTF-8"/>

<xsl:template match="/">
  <html>
  <head><meta charset="utf-8"/><title>Просроченные книги</title></head>
  <body>
    <h2>Просроченные выдачи (более 14 дней)</h2>
    <p>Всего: <xsl:value-of select="/report/overdue_books/@count"/> книг</p>

    <xsl:if test="/report/overdue_books/book">
      <table border="1" cellpadding="5">
        <tr><th>Инв. №</th><th>Название</th><th>Автор</th><th>Читатель</th><th>Выдано</th><th>Дней</th></tr>
        <xsl:for-each select="/report/overdue_books/book">
          <tr>
            <td><xsl:value-of select="inventory_number"/></td>
            <td><xsl:value-of select="title"/></td>
            <td><xsl:value-of select="author"/></td>
            <td><xsl:value-of select="reader_card"/></td>
            <td><xsl:value-of select="date_taken"/></td>
            <td><xsl:value-of select="days_borrowed"/></td>
          </tr>
        </xsl:for-each>
      </table>
    </xsl:if>

    <xsl:if test="not(/report/overdue_books/book)">
      <p> Нет просроченных выдач!</p>
    </xsl:if>
  </body>
  </html>
</xsl:template>

</xsl:stylesheet>