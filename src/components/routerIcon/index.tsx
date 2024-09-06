// import {defineComponent} from 'vue'
 
// export default defineComponent({
//     setup(props: {
//         type: string
//     }){
 
//         // 这里使用（）不用写return  如果是{}则需要写
//         // 内部只能有一个跟标签，你可以使用<></>
//         return (
//             <IconFont class="layout__head-icon" type="icon-wiki"/>
//         )
//     }
// });
import { createFromIconfontCN } from '@ant-design/icons-vue';
import { defineComponent } from 'vue';

const scriptUrls = new URL('../../../public/iconfont.js', import.meta.url).href;
const IconFont = createFromIconfontCN({
     scriptUrl: scriptUrls
});

export default defineComponent({
  setup(props: {
    type: string
  }) {
    return () => <IconFont type={`${props.type}`} />;
  },
});

