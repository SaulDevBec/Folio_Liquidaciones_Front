import type {JSX} from "react";


interface AuthProps {
    children: JSX.Element;
}

export const AuthLayout = ({children}: AuthProps) => {
    return (

        <div
            className={'min-h-screen bg-gradient-to-br from-blue-50 to-muted flex items-center justify-center p-4'}>
            {children}
        </div>
    );
};
