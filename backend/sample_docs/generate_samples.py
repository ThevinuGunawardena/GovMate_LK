"""Generate realistic sample official-style Sri Lankan application PDFs for testing and demo."""

from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


def create_pdf(path: Path, title: str, lines: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(path), pagesize=A4)
    width, height = A4
    y = height - 55

    c.setFont("Helvetica-Bold", 14)
    c.drawString(48, y, title)
    y -= 26

    c.setFont("Helvetica", 10)
    for line in lines:
        if y < 55:
            c.showPage()
            c.setFont("Helvetica", 10)
            y = height - 55
        if line.isupper() and len(line) > 5:
            c.setFont("Helvetica-Bold", 11)
            y -= 6
            c.drawString(48, y, line)
            c.setFont("Helvetica", 10)
        else:
            c.drawString(48, y, line)
        y -= 16
    c.save()


def main() -> None:
    out_dir = Path(__file__).resolve().parent

    create_pdf(
        out_dir / "sample_nic_form_drp.pdf",
        "DEPARTMENT FOR REGISTRATION OF PERSONS - SAMPLE NIC GUIDE (FORM D.R.P/1)",
        [
            "PURPOSE AND ELIGIBILITY",
            "Application for National Identity Card (NIC) by Sri Lankan citizens aged 15 years and above.",
            "School applicants must submit through the School Principal; adults through the Grama Niladhari.",
            "REQUIRED DOCUMENTS",
            "- Original Birth Certificate or extract certified by Additional District Registrar.",
            "- Completed Form D.R.P/1, 7, or 8 certified by Grama Niladhari and Divisional Secretary.",
            "- Recent ICAO standard photographs from a DRP-registered photo studio within 6 months.",
            "- Payment receipt if applying for amendment, duplicate, or One-Day service.",
            "OFFICIAL FEES AND PENALTIES",
            "- First-time NIC registration (Normal service): Free.",
            "- Revised/Amended NIC: LKR 500.00; Duplicate NIC: LKR 1,000.00.",
            "- One-Day Service surcharge: LKR 2,000.00; Late registration penalty: LKR 2,500.00.",
            "Source: https://drp.gov.lk",
        ],
    )

    create_pdf(
        out_dir / "sample_passport_k35a.pdf",
        "DEPARTMENT OF IMMIGRATION AND EMIGRATION - SAMPLE PASSPORT GUIDE (FORM K-35A)",
        [
            "PURPOSE AND ELIGIBILITY",
            "Application for Sri Lanka All-Countries Ordinary Passport (New / Renewal).",
            "Applicants aged 16 to 60 must appear in person for mandatory fingerprint biometrics.",
            "REQUIRED DOCUMENTS",
            "- Completed Application Form K-35A and online appointment confirmation.",
            "- Original National Identity Card (NIC) plus clear photocopy.",
            "- Original Birth Certificate plus clear photocopy.",
            "- Authorized Photo Studio acknowledgement slip (loose printed photos are not accepted).",
            "- Marriage Certificate or educational/service letters if updating surname or profession.",
            "PROCESSING FEES AND TIMELINES",
            "- Adult Normal Service (~30 working days): LKR 10,000.00.",
            "- Adult Urgent One-Day Service (same day at eligible offices): LKR 20,000.00.",
            "- Child (<16 years): LKR 3,000.00 Normal / LKR 9,000.00 Urgent.",
            "Source: https://www.immigration.gov.lk | Hotline: 1962",
        ],
    )

    create_pdf(
        out_dir / "sample_driving_licence_dmt.pdf",
        "DEPARTMENT OF MOTOR TRAFFIC - SAMPLE NEW DRIVING LICENCE GUIDE",
        [
            "PURPOSE AND ELIGIBILITY",
            "Procedure to obtain a new Sri Lanka light-vehicle driving licence via DMT and NTMI.",
            "Minimum age 17 years for NTMI medical and written exam (Learner Permit); 18 years for practical trial.",
            "REQUIRED DOCUMENTS",
            "- Original National Identity Card (NIC) or valid Passport containing NIC number.",
            "- Original Birth Certificate or certified copy.",
            "- NTMI Medical Fitness Certificate issued within the last 6 months (appointment.ntmi.lk).",
            "- Online DMT appointment confirmation.",
            "DEADLINES AND VALIDITY",
            "- NTMI Medical Fitness Certificate is valid for 6 months.",
            "- Learner Permit is valid for 18 months; wait at least 3 months before sitting practical trial.",
            "Source: https://dmt.gov.lk",
        ],
    )


if __name__ == "__main__":
    main()
