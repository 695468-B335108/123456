import type { CourseProfile } from "@/domain/types";

/**
 * 階段 2 的主要練習檔。
 * 只使用從零建立的虛構名稱，不要貼入真實診所班表。
 */
export const courseProfile: CourseProfile = {
  clinicName: "寶貝牙牙醫",
  shifts: [
    { id: "morning", label: "早診", start: "09:00", end: "12:00" },
    { id: "afternoon", label: "午診", start: "14:00", end: "17:00" },
    { id: "evening", label: "晚診", start: "18:00", end: "21:00" },
  ],
  people: [
    {
      id: "doctor-huang-yu-ting-demo",
      displayName: "黃育亭醫師",
      role: "doctor",
      availability: [
        { weekday: 3, shiftId: "afternoon" },
        { weekday: 3, shiftId: "evening" },
        { weekday: 6, shiftId: "morning", weeksOfMonth: [1, 3] },
        { weekday: 6, shiftId: "afternoon", weeksOfMonth: [1, 3] },
      ],
      scheduleNote: "休診：週日、一、二、四、五",
      recurringOff: [0, 1, 2, 4, 5],
    },
    {
      id: "doctor-huang-yu-jyun-demo",
      displayName: "黃榆鈞醫師",
      role: "doctor",
      availability: [
        { weekday: 2, shiftId: "afternoon" },
        { weekday: 2, shiftId: "evening" },
        { weekday: 6, shiftId: "morning", weeksOfMonth: [2] },
        { weekday: 6, shiftId: "afternoon", weeksOfMonth: [2] },
      ],
    },
    {
      id: "doctor-lin-shu-an-demo",
      displayName: "林紓安醫師",
      role: "doctor",
      availability: [
        { weekday: 1, shiftId: "afternoon" },
        { weekday: 1, shiftId: "evening" },
        { weekday: 5, shiftId: "afternoon" },
        { weekday: 5, shiftId: "evening" },
      ],
    },
    {
      id: "doctor-chen-bing-yuan-demo",
      displayName: "陳昺元醫師",
      role: "doctor",
      availability: [
        { weekday: 4, shiftId: "afternoon" },
        { weekday: 4, shiftId: "evening" },
      ],
    },
    {
      id: "doctor-yu-bo-xuan-demo",
      displayName: "余柏萱醫師",
      role: "doctor",
      availability: [
        { weekday: 5, shiftId: "afternoon" },
        { weekday: 5, shiftId: "evening" },
      ],
    },
    {
      id: "doctor-zhu-bo-fei-demo",
      displayName: "朱柏非醫師",
      role: "doctor",
      availability: [
        { weekday: 4, shiftId: "afternoon" },
        { weekday: 4, shiftId: "evening" },
      ],
    },
    {
      id: "doctor-huang-ting-yu-demo",
      displayName: "黃婷愉醫師",
      role: "doctor",
      availability: [
        { weekday: 6, shiftId: "morning", weeksOfMonth: [4, 5] },
        { weekday: 6, shiftId: "afternoon", weeksOfMonth: [4, 5] },
      ],
    },
    { id: "assistant-li-qing-na-demo", displayName: "李青娜", role: "assistant", assistantRole: "front-desk" },
    { id: "assistant-cai-yu-rong-demo", displayName: "蔡語容", role: "assistant", assistantRole: "chairside" },
    { id: "assistant-su-fei-en-demo", displayName: "蘇扉恩", role: "assistant", assistantRole: "chairside" },
    {
      id: "assistant-jing-yue-demo",
      displayName: "晶悅 RITA",
      role: "assistant",
      scheduleNote: "支援助理",
      assistantRole: "support",
    },
  ],
};
