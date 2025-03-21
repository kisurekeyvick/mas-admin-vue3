import ZH_PRO from '@/utils/i18/zh_pro.json';
import ZH_DEV from '@/utils/i18/zh_dev.json';
import LunxunLogo from '@/assets/images/common/logo_matrix.png';
import STLogo from '@/assets/images/common/logo_matrix.png';

/**
 * @function
 * @desc 使用的环境语言
 * @returns 
 */
export const useI18 = (): any => {
    if (import.meta.env.MODE === 'production') {
        return ZH_PRO;
    } else if (import.meta.env.MODE === 'test') {
        return ZH_DEV;
    } else {
        return ZH_DEV;
    }
}

/**
 * @function
 * @desc 找到对应的环境语言
 * @param field 
 */
export const useLanguage = (fields: string[]) => {
    try {
        const envLanguageInfo = useI18();
        let result = '';
        let tempLanguageObject: any = null;
        fields.forEach((field, index) => {
            if (!tempLanguageObject) {
                tempLanguageObject = envLanguageInfo[field];
            } else {
                tempLanguageObject = tempLanguageObject[field];
            }

            if (index === fields.length - 1) {
                result = tempLanguageObject;
            }
        });

        return result;
    } catch (error) {
        return '';
    }
}

const PROImgList = {
    'companyLogo': STLogo
}
const DEV_TEST_STAGE_ImgList = {
    'companyLogo': LunxunLogo
}
const useImgList = (): any => {
    if (import.meta.env.MODE === 'production') {
        return PROImgList;
    }  else if (import.meta.env.MODE === 'test') {
        return DEV_TEST_STAGE_ImgList;
    } else {
        return DEV_TEST_STAGE_ImgList;
    }
}
/**
 * @function
 * @desc 不同环境使用不同的图片
 * @param field 
 * @returns 
 */
export const usePicture = (field: string) => {
    const imgList = useImgList();
    return imgList[field]
}