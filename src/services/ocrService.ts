import axios from "axios";

export interface AadhaarOcrData {
  aadhaarNumber: string | null;
  name: string | null;
  dob: string | null;
  gender: string | null;
  mobile: string | null;
  address: string | null;
  pinCode: string | null;
}

export interface AadhaarValidationResult {
  isValid: boolean;
  errorCode: "NOT_AADHAAR_CARD" | "FRONT_BACK_MISMATCH" | null;
  isAadhaar: boolean;
  frontIsAadhaar: boolean;
  backIsAadhaar: boolean;
  isSameAadhaar: boolean | null;
  message: string;
}

export interface OcrResponse {
  ok: boolean;
  data?: AadhaarOcrData;
  validation?: AadhaarValidationResult;
  error?: string;
}

export async function runOcr(frontImage: File, backImage: File): Promise<OcrResponse> {
  const formData = new FormData();
  formData.append("front", frontImage);
  formData.append("back", backImage);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

  try {
    const res = await axios.post(`${apiUrl}/api/ocr`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return {
      ok: true,
      data: res.data.data,
      validation: res.data.validation,
    };
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response?.data) {
      const payload = error.response.data as {
        error?: string;
        validation?: AadhaarValidationResult;
      };
      return {
        ok: false,
        error: payload.error || "Failed to run OCR",
        validation: payload.validation,
      };
    }

    console.error("OCR request failed:", error);
    return {
      ok: false,
      error: "Failed to run OCR",
    };
  }
}
