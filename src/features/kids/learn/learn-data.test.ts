import { describe, expect, it } from "vitest";
import { ACTIVITIES, LEARN_PROFILE, LESSON, formatTime } from "./learn-data";

describe("contenido educativo de demostración", () => {
  it("identifica el perfil como ficticio y mantiene actividades únicas", () => {
    expect(LEARN_PROFILE.source).toBe("demo");
    expect(new Set(ACTIVITIES.map(item => item.id)).size).toBe(ACTIVITIES.length);
    expect(LESSON).toHaveLength(5);
  });
  it("formatea el temporizador de dos minutos", () => {
    expect(formatTime(120)).toBe("2:00");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(0)).toBe("0:00");
  });
});
