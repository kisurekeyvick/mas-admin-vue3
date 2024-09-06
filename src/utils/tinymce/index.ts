const initEditor = {
    language_url: '/tinymce/js/tinymce/langs/zh_CN.js', //引入语言包文件
    language: 'zh_CN', //语言类型
    // plugins: 'print preview searchreplace autolink directionality visualblocks visualchars fullscreen image link media template code codesample table charmap hr pagebreak nonbreaking anchor insertdatetime advlist lists wordcount textpattern autosave',
    toolbar:'undo redo removeformat| fontsize forecolor bold italic | lineheight |\
            alignleft aligncenter alignright alignjustify outdent indent | cut copy paste pastetext| removeformat  |  selectall ',
    font_size_formats: "16px 18px 24px 28px 36px 56px", // 字体大小
    font_formats:'微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;',
    formats: {
      bold: { inline: 'span', styles: { 'font-weight': 'bold' } },
      italic: { inline: 'span', styles: { 'font-style': 'italic' } }
    },
    content_style: 'img {max-width:300px;vertical-align:top}',
    menubar: false,
    menu: { //顶部菜单管理
      edit: { title: '编辑', items: 'undo redo | cut copy paste pastetext | selectall' },
      insert: { title: '插入', items: 'link image  |  hr' },
      view: { title: '查看', items: 'visualaid' },
    },
    license_key: 'gpl',
    valid_elements: 'p[style|class],span[style|class],img[src|alt|width|height|style|class]', // 仅允许特定标签和属性
    paste_preprocess: (plugin: any, args: any) => {
        args.content = args.content.replace(/<(\/?)(?!p|span|img)([^>]+)>/g, '');
    },
    setup: (editor: any) => {
        // editor.on('init', () => {
        //     editor.getBody().style.fontSize = '18px';
        // });
    }
    // 
    // images_upload_handler: (blobInfo: any, success: Function, failure: Function) => {
    //   const img = 'data:image/jpeg;base64,' + blobInfo.base64();
    //   return new Promise((resolve) => {
    //     resolve(img)
    //   })
    // }
}

export {
    initEditor
}

