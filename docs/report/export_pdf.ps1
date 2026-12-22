# Opens the generated DOCX in Microsoft Word, updates all fields (table of contents,
# list of figures/tables, SEQ captions, page numbers), saves it and exports a PDF.
param([string]$Docx = "CAWise_Capstone_Final_Report.docx")
$ErrorActionPreference = "Stop"
$path = (Resolve-Path $Docx).Path
$pdf = [System.IO.Path]::ChangeExtension($path, ".pdf")
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($path)
    # Built-in TOC 1 (-20), TOC 2 (-21) and Table of Figures (-36): compact single spacing.
    foreach ($id in @(-20, -21, -36)) {
        $st = $doc.Styles.Item($id)
        $st.Font.Name = "Times New Roman"
        $st.Font.Size = 11.5
        $st.ParagraphFormat.LineSpacingRule = 0   # single
        $st.ParagraphFormat.SpaceBefore = 0
        $st.ParagraphFormat.SpaceAfter = 2
    }
    $doc.Styles.Item(-21).ParagraphFormat.LeftIndent = 17
    $doc.Fields.Update() | Out-Null
    $doc.Repaginate()
    foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
    $doc.Repaginate()
    foreach ($toc in $doc.TablesOfContents) { $toc.UpdatePageNumbers() }
    $doc.Fields.Update() | Out-Null
    $doc.Save()
    $doc.ExportAsFixedFormat($pdf, 17)   # 17 = wdExportFormatPDF
    $pages = $doc.ComputeStatistics(2)   # 2 = wdStatisticPages
    Write-Output "pages=$pages"
    $doc.Close([ref]0)
} finally {
    $word.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
}
Write-Output "pdf=$pdf"
