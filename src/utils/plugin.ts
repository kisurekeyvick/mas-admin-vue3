import type { App } from 'vue';
import ProLayout, { PageContainer } from '@ant-design-vue/pro-layout';
import {
  ConfigProvider, Alert, DatePicker, Layout, Button, Select, Radio, Checkbox, InputNumber, Pagination, SelectOption, Menu, 
  Dropdown, Avatar, Input, Modal, Switch, Table, Tabs, Form, Timeline, Col, Row, Popconfirm, Tag, Spin, Tooltip, PageHeader,
  Upload, Collapse, BackTop, Skeleton, Empty, Breadcrumb, Tree, Image, Carousel, Divider, Card, Drawer
} from 'ant-design-vue';
import 'ant-design-vue/es/button/style';
import 'ant-design-vue/es/message/style';
import 'ant-design-vue/es/layout/style';
import 'ant-design-vue/es/select/style';
import 'ant-design-vue/es/input/style';
import 'ant-design-vue/es/radio/style';
import 'ant-design-vue/es/alert/style';
import 'ant-design-vue/es/checkbox/style';
import 'ant-design-vue/es/input-number/style';
import 'ant-design-vue/es/date-picker/style';
import 'ant-design-vue/es/modal/style';
import 'ant-design-vue/es/dropdown/style';
import 'ant-design-vue/es/menu/style';
import 'ant-design-vue/es/avatar/style';
import 'ant-design-vue/es/switch/style';
import 'ant-design-vue/es/table/style';
import 'ant-design-vue/es/tabs/style';
import 'ant-design-vue/es/form/style';
import 'ant-design-vue/es/timeline/style';
import 'ant-design-vue/es/col/style';
import 'ant-design-vue/es/row/style';
import 'ant-design-vue/es/popconfirm/style';
import 'ant-design-vue/es/tag/style';
import 'ant-design-vue/es/spin/style';
import 'ant-design-vue/es/tooltip/style';
import 'ant-design-vue/es/page-header/style';
import 'ant-design-vue/es/upload/style';
import 'ant-design-vue/es/collapse/style';
import 'ant-design-vue/es/back-top/style';
import 'ant-design-vue/es/skeleton/style';
import 'ant-design-vue/es/empty/style';
import 'ant-design-vue/es/tree/style';
import 'ant-design-vue/es/image/style';
import 'ant-design-vue/es/carousel/style';
import 'ant-design-vue/es/back-top/style';
import 'ant-design-vue/es/notification/style';
import 'ant-design-vue/es/divider/style';
import 'ant-design-vue/es/card/style';
import 'ant-design-vue/es/drawer/style';

import '@ant-design-vue/pro-layout/dist/style.less';

export default {
  install(app: App) {
    app.use(ConfigProvider)
      .use(Empty)
      .use(Divider)
      .use(Drawer)
      .use(Card)
      .use(Upload)
      .use(Layout)
      .use(Button)
      .use(Select)
      .use(SelectOption)
      .use(Input)
      .use(Modal)
      .use(Dropdown)
      .use(DatePicker)
      .use(Alert)
      .use(Menu)
      .use(Avatar)
      .use(Switch)
      .use(Table)
      .use(Radio)
      .use(Checkbox)
      .use(InputNumber)
      .use(Pagination)
      .use(Tabs)
      .use(Form)
      .use(Timeline)
      .use(Col)
      .use(Row)
      .use(Popconfirm)
      .use(Tag)
      .use(Spin)
      .use(Tooltip)
      .use(PageHeader)
      .use(ProLayout)
      .use(Collapse)
      .use(BackTop)
      .use(Skeleton)
      .use(PageContainer)
      .use(Breadcrumb)
      .use(Tree)
      .use(Image)
      .use(Carousel);
  },
};
