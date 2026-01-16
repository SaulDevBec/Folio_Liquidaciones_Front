export const formatDateToSpanish = (dateString: string): string => {
    if (!dateString) {
        return '';
    } else if (dateString.includes('1900-01-01')) {
        return '-';
    }

    const date = new Date(dateString);


    return new Intl.DateTimeFormat('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }).format(date);
};