import type {DetailUser} from "@/interfaces/UserData.ts";

export const getUserEmail = (data: DetailUser | null): string | null => {
    const userData: DetailUser =
        data || JSON.parse(localStorage.getItem("userData")!);

    if (userData.email) {
        return userData.email.includes("@tracusa") ? userData.email : null;
    } else if (userData.employee.employeePersonalDataDto.email) {
        const email: string = userData.employee.employeePersonalDataDto.email!;

        return email.includes("@tracusa") ? email : null;
    }

    return null;
};
