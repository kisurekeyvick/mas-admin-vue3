import apis from '@/api';
import { localStorage } from '@/utils/storage/index';
import { StorageListEnum, PageTypeEnum } from '@/utils/enums/storage';

export interface ILoginFormState {
    username: string,
    password: string,
    code?: string
    uuid?: string
}

/**
 * @function
 * @desc 获取用户信息
 */
export const getLoginUserInfo = (appStore: any) => {
    return new Promise((resolve) => {
        apis.getLoginUserInfo().then((res: any) => {
            if (res.code === 0) {
                if (res.data) {
                    const { user, roles } = res.data;
                    const isAdmin = (roles as string[]).some(i => i.includes('admin'));
                    localStorage.set(StorageListEnum.USERINFO, {
                        ...user,
                        username: user.nickname,
                        isAdmin,
                        roles
                    });

                    appStore.updateIsAppAdmin(isAdmin);
                }

                resolve('');
            }
        });
    });
}