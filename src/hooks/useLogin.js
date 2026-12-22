import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'sonner';

// في ملف useLogin.js
export const useLogin = () => {
    const setLogin = useAuthStore((state) => state.setLogin);

    return useMutation({
        mutationFn: async (credentials) => {
            const { data } = await api.post('/api/restaurant/auth/login', {
                ...credentials,
                deviceType: credentials.deviceType || 'web',
            });
            return data;
        },
        onSuccess: (res) => {
            const userData = res.data?.admin;
            const token = res.data?.token;
            const refreshToken = res.data?.refreshToken;
            const schedules = res.data?.schedules; // 👈 استخراج الجداول من الاستجابة

            if (userData && token && refreshToken) {
                setLogin(userData, token, schedules, refreshToken); // 👈 تمريرها لدالة الحفظ
                toast.success(`Welcome ${userData.name}`);
            } else {
                toast.error('Unexpected response format');
            }
        },
        onError: (error) => {
            const serverErrorMessage = 
                error?.response?.data?.error?.message ||  
                error?.response?.data?.message ||         
                error?.message ||                          
                'Invalid Credentials';                     

            toast.error(serverErrorMessage);
        },
    });
};