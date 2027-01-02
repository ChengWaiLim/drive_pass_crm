<template>
  <v-card class="form-card">
    <v-card-title class="d-flex align-center py-4 px-6 form-header">
      <v-avatar size="36" color="blue lighten-5" class="mr-3">
        <v-icon color="primary">{{ isCreateMode ? 'mdi-clipboard-plus' : 'mdi-clipboard-edit' }}</v-icon>
      </v-avatar>
      <div>
        <div class="text-h6 font-weight-bold leading-tight">{{ title }}</div>
        <div class="caption grey--text">管理學員訂單、考場牌照、派單與付款狀態</div>
      </div>
      <v-spacer></v-spacer>
      <v-btn icon :disabled="submitting" @click="$emit('close')">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </v-card-title>
    <v-divider></v-divider>

    <v-card-text class="pa-6 form-body">
      <v-form ref="form" v-model="formValid" lazy-validation>
        <!-- Student Info -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-account</v-icon>
            學員資料
          </div>
          <v-row dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="item.studentName"
                label="學員姓名 *"
                outlined
                dense
                :rules="[v => !!v || '請輸入學員姓名']"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="item.studentPhone"
                label="電話號碼 (8位) *"
                outlined
                dense
                maxlength="8"
                :rules="[v => /^\d{8}$/.test(String(v || '').trim()) || '請輸入 8 位數字電話']"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="item.user_id"
                label="會員 ID"
                outlined
                dense
              ></v-text-field>
            </v-col>
          </v-row>
        </div>

        <!-- Exam & Catalog -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-map-marker-radius</v-icon>
            牌照、考場與時間
          </div>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.licenseId"
                label="牌照"
                outlined
                dense
                clearable
                :items="licenseList"
                item-text="name_zh"
                item-value="ID"
                @change="onLicenseChange"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.areaId"
                label="地區"
                outlined
                dense
                clearable
                :items="areaList"
                item-text="name_zh"
                item-value="ID"
                @change="onAreaChange"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.examAddressId"
                label="考試地址 *"
                outlined
                dense
                :items="examAddressList"
                item-text="address_zh"
                item-value="ID"
                :rules="[v => !!v || !!item.examAddressName || '請選擇考試地址']"
                @change="onExamAddressChange"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="3">
              <v-text-field
                v-model="item.examTime"
                label="考期"
                placeholder="YYYY-MM-DD"
                outlined
                dense
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="3">
              <v-select
                v-model="item.teachingLanguage"
                label="教學語言"
                outlined
                dense
                clearable
                :items="languageOptions"
                item-text="text"
                item-value="value"
              ></v-select>
            </v-col>
          </v-row>
          <v-row dense>
            <v-col cols="6" sm="3">
              <v-checkbox v-model="item.wearGlasses" label="佩戴眼鏡" dense hide-details></v-checkbox>
            </v-col>
            <v-col cols="6" sm="3">
              <v-checkbox v-model="item.delay4Months" label="延遲4個月" dense hide-details></v-checkbox>
            </v-col>
            <v-col cols="6" sm="3">
              <v-checkbox v-model="item.needExamAgency" label="代辦考試" dense hide-details></v-checkbox>
            </v-col>
            <v-col cols="6" sm="3">
              <v-checkbox v-model="item.needLicenseAgency" label="代辦牌照" dense hide-details></v-checkbox>
            </v-col>
          </v-row>
        </div>

        <!-- Coach Assignment & Status -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-school</v-icon>
            派單與狀態
          </div>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.status"
                label="訂單狀態"
                outlined
                dense
                :items="statusOptions"
                item-text="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.payment_status"
                label="付款狀態"
                outlined
                dense
                :items="paymentStatusOptions"
                item-text="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model="item.assignedCoachName" label="指派師傅名稱" outlined dense></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model="item.assignedCoachPhone" label="指派師傅電話" outlined dense></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model="item.receiptNo" label="收據編號" outlined dense></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="item.changeReason"
                label="轉師傅 / 備註原因"
                outlined
                dense
                rows="2"
                auto-grow
                hide-details="auto"
              ></v-textarea>
            </v-col>
          </v-row>
        </div>

        <!-- Fees -->
        <div class="section-block">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-cash-multiple</v-icon>
            費用明細 (HK$)
          </div>
          <v-row dense>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.carRentDeposit" type="number" label="租車按金" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.platformFee" type="number" label="平台費" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.coachRentShare" type="number" label="師傅分成" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.optionalServiceExam" type="number" label="代辦考試費" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.optionalServiceLicence" type="number" label="代辦牌照費" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.agencyServiceFee" type="number" label="代辦服務費" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model="item.couponCode" label="優惠碼" outlined dense></v-text-field>
            </v-col>
            <v-col cols="6" sm="4">
              <v-text-field v-model.number="item.couponDiscount" type="number" label="優惠折扣" outlined dense prefix="$"></v-text-field>
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field v-model.number="item.totalPaidToPlatform" type="number" label="實付總額" outlined dense prefix="$"></v-text-field>
            </v-col>
          </v-row>
        </div>
      </v-form>
    </v-card-text>

    <v-divider></v-divider>
    <v-card-actions class="px-6 py-4">
      <v-spacer></v-spacer>
      <v-btn text color="grey darken-1" :disabled="submitting" @click="$emit('close')">取消</v-btn>
      <v-btn depressed color="primary" :loading="submitting" @click="submit">
        {{ isCreateMode ? '建立訂單' : '儲存更新' }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: "OrderForm",
  props: {
    title: { type: String, default: "訂單資料" },
    value: { type: Object, required: true },
    licenseList: { type: Array, default: () => [] },
    areaList: { type: Array, default: () => [] },
    examAddressList: { type: Array, default: () => [] },
    submitting: { type: Boolean, default: false },
  },
  data() {
    return {
      formValid: true,
      item: Object.assign({}, this.value),
      languageOptions: [
        { text: "廣東話", value: "粵語" },
        { text: "普通話", value: "普通話" },
        { text: "英語", value: "英語" },
      ],
      statusOptions: [
        { text: "新訂單 (12)", value: "12" },
        { text: "待聯絡學員 (1)", value: "1" },
        { text: "師傅已接單 (2)", value: "2" },
        { text: "師傅已拒絕 (3)", value: "3" },
        { text: "處理中 (6)", value: "6" },
        { text: "客服已確認 (7)", value: "7" },
        { text: "已取消 (9)", value: "9" },
        { text: "申請轉師傅 (15)", value: "15" },
      ],
      paymentStatusOptions: [
        { text: "未付款 (0)", value: "0" },
        { text: "已付款 (2)", value: "2" },
      ],
    };
  },
  computed: {
    isCreateMode() {
      return !this.item.ID;
    },
  },
  watch: {
    value: {
      deep: true,
      handler(val) {
        this.item = Object.assign({}, val);
      },
    },
  },
  methods: {
    onLicenseChange(id) {
      const found = this.licenseList.find((x) => x.ID === id);
      this.item.licenseName = found ? found.name_zh : "";
    },
    onAreaChange(id) {
      const found = this.areaList.find((x) => x.ID === id);
      this.item.areaName = found ? found.name_zh : "";
    },
    onExamAddressChange(id) {
      const found = this.examAddressList.find((x) => x.ID === id);
      this.item.examAddressName = found ? found.address_zh : "";
    },
    submit() {
      if (!this.$refs.form.validate()) return;
      this.$emit("submit", Object.assign({}, this.item));
    },
  },
};
</script>

<style lang="sass" scoped>
.form-header
  background: #F8FBFE
.section-title
  font-size: 0.92rem
  font-weight: 700
  color: #0072BB
.form-body
  max-height: 70vh
  overflow-y: auto
</style>
