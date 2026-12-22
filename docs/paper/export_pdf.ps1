# Opens the paper DOCX in Microsoft Word, updates fields (page numbers), saves, and exports a PDF.
param([string]$Docx = "CAWise_IDP_Research_Paper.docx")
$ErrorActionPreference = "Stop"
$path = (Resolve-Path $Docx).Path
$pdf = [System.IO.Path]::ChangeExtension($path, ".pdf")
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($path)
    $doc.Fields.Update() | Out-Null
    $doc.Repaginate()
    $doc.Save()
    $doc.ExportAsFixedFormat($pdf, 17)
    Write-Output ("pages=" + $doc.ComputeStatistics(2))
    $doc.Close([ref]0)
} finally {
    $word.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
}
Write-Output "pdf=$pdf"
