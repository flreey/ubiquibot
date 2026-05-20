import { getConflictingRecognizedLabelWarnings } from "./pricing-label";
import { BotConfig } from "../../types/configuration-types";
import { Label } from "../../types/label";

function label(name: string): Label {
  return {
    id: 1,
    node_id: name,
    url: "",
    name,
    color: "",
    default: false,
    description: null,
  };
}

const config = {
  labels: {
    time: ["Time: <1 Hour", "Time: <2 Hours", "Time: <4 Hours", "Time: <1 Day", "Time: <1 Week"],
    priority: [
      "Priority: 1 (Normal)",
      "Priority: 2 (Medium)",
      "Priority: 3 (High)",
      "Priority: 4 (Urgent)",
      "Priority: 5 (Emergency)",
    ],
  },
} as BotConfig;

describe("pricing label conflict warnings", () => {
  it("warns when an issue has multiple recognized labels in the same pricing category", () => {
    const warnings = getConflictingRecognizedLabelWarnings(
      [
        label("Time: <1 Hour"),
        label("Time: <1 Day"),
        label("Priority: 1 (Normal)"),
        label("Priority: 3 (High)"),
        label("unrelated"),
      ],
      config
    );

    expect(warnings).toEqual([
      'Conflicting time labels found: "Time: <1 Hour", "Time: <1 Day". The bot will use the cheapest label for pricing; remove the extra time label to avoid ambiguity.',
      'Conflicting priority labels found: "Priority: 1 (Normal)", "Priority: 3 (High)". The bot will use the cheapest label for pricing; remove the extra priority label to avoid ambiguity.',
    ]);
  });

  it("does not warn for one recognized time and priority label", () => {
    const warnings = getConflictingRecognizedLabelWarnings(
      [label("Time: <1 Hour"), label("Priority: 1 (Normal)")],
      config
    );

    expect(warnings).toEqual([]);
  });
});
