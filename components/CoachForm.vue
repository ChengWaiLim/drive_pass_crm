<template>
  <v-card class="form-card">
    <v-card-title class="d-flex align-center py-4 px-6 form-header">
      <v-avatar size="36" color="blue lighten-5" class="mr-3">
        <v-icon color="primary">{{ isCreateMode ? 'mdi-account-plus' : 'mdi-account-edit' }}</v-icon>
      </v-avatar>
      <div>
        <div class="text-h6 font-weight-bold leading-tight">{{ title }}</div>
        <div class="caption grey--text">
          {{ isCreateMode ? '填寫師傅基本資料與教學範圍，頭像及牌照圖片將於建立後自動上傳' : '更新師傅資料；圖片更換會即時上傳至伺服器' }}
        </div>
      </div>
      <v-spacer></v-spacer>
      <v-btn icon :disabled="isBusy" @click="handleCloseEdit">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </v-card-title>
    <v-divider></v-divider>

    <v-card-text class="pa-6 form-body">
      <v-form ref="form" v-model="formValid" lazy-validation>
        <!-- Basic Info -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-account-tie</v-icon>
            基本資料
          </div>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="item.coachName"
                label="師傅名稱 *"
                placeholder="例如：陳大文師傅"
                outlined
                dense
                :rules="rules.coachName"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="item.phone"
                label="電話號碼 *"
                placeholder="例如：91234567"
                outlined
                dense
                type="tel"
                prepend-inner-icon="mdi-phone-outline"
                :rules="rules.phone"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.language"
                label="教學語言 *"
                outlined
                dense
                :items="languageList"
                item-text="name"
                item-value="code"
                prepend-inner-icon="mdi-translate"
                :rules="rules.language"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="item.price"
                label="每堂價格 (HK$) *"
                placeholder="例如：500"
                outlined
                dense
                type="number"
                step="0.01"
                min="0"
                prefix="HK$"
                hint="顯示單位為港幣元，儲存時自動換算為仙"
                persistent-hint
                :rules="rules.price"
              ></v-text-field>
            </v-col>
            <v-col cols="12" class="pt-1">
              <div class="d-flex align-center justify-space-between px-3 py-2 status-box">
                <div>
                  <div class="body-2 font-weight-medium">啟用師傅帳號</div>
                  <div class="caption grey--text">停用後師傅將不會出現在學員端搜尋列表中</div>
                </div>
                <v-switch
                  v-model="item.isEnable"
                  hide-details
                  inset
                  color="success"
                  class="mt-0 pt-0"
                ></v-switch>
              </div>
            </v-col>
          </v-row>
        </div>

        <!-- Teaching Scope -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-map-marker-radius</v-icon>
            教學範圍與簡介
          </div>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.license"
                label="牌照 *"
                multiple
                chips
                small-chips
                deletable-chips
                outlined
                dense
                :items="licenseList"
                item-text="name_zh"
                item-value="code"
                :rules="rules.license"
              ></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="item.area"
                label="地區 *"
                multiple
                chips
                small-chips
                deletable-chips
                outlined
                dense
                :items="areaList"
                item-text="name_zh"
                item-value="code"
                :rules="rules.area"
              ></v-select>
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="item.examAddress"
                label="考試地址 *"
                multiple
                chips
                small-chips
                deletable-chips
                outlined
                dense
                :items="examAddressList"
                item-text="address_zh"
                item-value="addressCode"
                :rules="rules.examAddress"
              ></v-select>
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="item.intro"
                label="簡介（選填）"
                placeholder="介紹師傅教學經驗、車型、合格率或特色..."
                outlined
                dense
                rows="3"
                auto-grow
                hide-details="auto"
              ></v-textarea>
            </v-col>
          </v-row>
        </div>

        <!-- Images & Documents -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="primary" class="mr-1">mdi-image-multiple</v-icon>
            頭像與牌照文件
          </div>
          <v-row>
            <v-col cols="12" md="5">
              <image-upload
                v-model="item.iconUrl"
                label="頭像"
                :owner-id="item.ID || ''"
                :upload-fn="uploadCoachFile"
                :pending-files.sync="pendingIconFiles"
                :disabled="submitting"
                @uploading="onIconUploading"
              ></image-upload>
            </v-col>
            <v-col cols="12" md="7">
              <image-upload
                v-model="item.licenseUrl"
                label="牌照圖片"
                multiple
                :owner-id="item.ID || ''"
                :upload-fn="uploadCoachFile"
                :pending-files.sync="pendingLicenseFiles"
                :disabled="submitting"
                @uploading="onLicenseUploading"
              ></image-upload>
            </v-col>
          </v-row>
        </div>

        <!-- Password -->
        <div class="section-block">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="section-title">
              <v-icon small color="primary" class="mr-1">mdi-lock-outline</v-icon>
              帳號密碼
            </div>
            <v-switch
              v-if="!isCreateMode"
              v-model="isSetPassword"
              label="變更密碼"
              dense
              hide-details
              class="mt-0 pt-0"
            ></v-switch>
          </div>
          <v-row v-if="isSetPassword || isCreateMode" dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="password"
                label="密碼 *"
                placeholder="最少 6 個字元"
                outlined
                dense
                :type="showPassword ? 'text' : 'password'"
                :append-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                :rules="rules.password"
                @click:append="showPassword = !showPassword"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="confirmPassword"
                label="確認密碼 *"
                placeholder="再次輸入密碼"
                outlined
                dense
                :type="showPassword ? 'text' : 'password'"
                :error-messages="passwordError"
                :rules="rules.confirmPassword"
              ></v-text-field>
            </v-col>
          </v-row>
          <div v-else class="caption grey--text px-1">
            保留現有密碼不變；如需重設，請開啟右上角「變更密碼」。
          </div>
        </div>
      </v-form>
    </v-card-text>

    <v-divider></v-divider>
    <v-card-actions class="px-6 py-4 form-footer">
      <div v-if="isUploading" class="caption primary--text d-flex align-center">
        <v-progress-circular indeterminate size="16" width="2" class="mr-2"></v-progress-circular>
        圖片上傳中...
      </div>
      <v-spacer></v-spacer>
      <v-btn text color="grey darken-1" :disabled="isBusy" @click="handleCloseEdit">取消</v-btn>
      <v-btn
        depressed
        color="primary"
        class="px-6"
        :disabled="isBusy"
        :loading="submitting"
        @click="handleConfirmEdit"
      >
        {{ isCreateMode ? '創建師傅' : '儲存修改' }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>
<script lang="js">
import BaseRequest from "@/static/BaseRequest";
export default {
  props: {
    title: {
      type: String,
      required: false,
      default: ""
    },
    item: {
      type: Object,
      required: true,
      default: () => ({})
    },
    areaList: {
      type: Array,
      required: true,
      default: () => []
    },
    licenseList: {
      type: Array,
      required: true,
      default: () => []
    },
    examAddressList: {
      type: Array,
      required: true,
      default: () => []
    },
    isCreateMode: {
      type: Boolean,
      required: false,
      default: false
    },
    submitting: {
      type: Boolean,
      required: false,
      default: false
    },
  },
  computed: {
    isUploading() {
      return this.iconUploading || this.licenseUploading
    },
    isBusy() {
      return this.isUploading || this.submitting
    },
    rules() {
      return {
        coachName: [v => (v != null && String(v).trim() !== "") || "請輸入師傅名稱"],
        phone: [
          v => (v != null && String(v).trim() !== "") || "請輸入電話號碼",
          v => (!isNaN(v) && Number(v) > 0) || "電話號碼格式無效"
        ],
        language: [v => (v != null && String(v).trim() !== "") || "請選擇教學語言"],
        price: [
          v => (v != null && v !== "") || "請輸入每堂價格",
          v => (!isNaN(v) && Number(v) > 0) || "價格必須大於 0"
        ],
        license: [v => (Array.isArray(v) && v.length > 0) || "請至少選擇一項牌照"],
        area: [v => (Array.isArray(v) && v.length > 0) || "請至少選擇一個地區"],
        examAddress: [v => (Array.isArray(v) && v.length > 0) || "請至少選擇一個考試地址"],
        password: [
          v => (v != null && String(v).length >= 6) || "密碼至少需要 6 個字元"
        ],
        confirmPassword: [
          v => v === this.password || "兩次輸入的密碼不一致"
        ]
      }
    }
  },
  watch: {
    item() {
      this.resetPasswordFields()
      this.resetPendingFiles()
      if (this.$refs.form) {
        this.$refs.form.resetValidation()
      }
    },
    isSetPassword() {
      this.password = ""
      this.confirmPassword = ""
      this.passwordError = ""
      this.showPassword = false
    }
  },
  methods: {
    uploadCoachFile(coachID, file) {
      return BaseRequest.uploadCoachFile(coachID, file)
    },
    onIconUploading(status) {
      this.iconUploading = status
    },
    onLicenseUploading(status) {
      this.licenseUploading = status
    },
    resetPendingFiles() {
      this.pendingIconFiles = []
      this.pendingLicenseFiles = []
      this.iconUploading = false
      this.licenseUploading = false
    },
    resetPasswordFields() {
      this.password = ""
      this.confirmPassword = ""
      this.passwordError = ""
      this.isSetPassword = false
      this.showPassword = false
    },
    handleCloseEdit() {
      this.resetPendingFiles()
      this.resetPasswordFields()
      this.$emit("close")
    },
    handleConfirmEdit() {
      if (this.$refs.form && !this.$refs.form.validate()) {
        return
      }
      var options = {
        iconFiles: this.pendingIconFiles.slice(),
        licenseFiles: this.pendingLicenseFiles.slice(),
        isSetPassword: this.isSetPassword
      }
      var shouldSetPassword = this.isCreateMode || this.isSetPassword
      if (!shouldSetPassword) {
        this.passwordError = ""
        this.$emit("confirm", options)
        return
      }
      var password = this.password == null ? "" : String(this.password)
      var confirmPassword = this.confirmPassword == null ? "" : String(this.confirmPassword)
      if (password.length < 6) {
        this.passwordError = "密碼至少需要6個字元"
        return
      }
      if (password !== confirmPassword) {
        this.passwordError = "密碼不一致"
        return
      }
      this.passwordError = ""
      this.item.password = password
      this.$emit("confirm", options)
    }
  },
  data() {
    return {
      formValid: true,
      password: "",
      confirmPassword: "",
      passwordError: "",
      showPassword: false,
      isSetPassword: false,
      pendingIconFiles: [],
      pendingLicenseFiles: [],
      iconUploading: false,
      licenseUploading: false,
      languageList: [
        { name: "廣東話", code: "ZH" },
        { name: "普通話", code: "CN" },
        { name: "英文", code: "EN" },
      ]
    }
  }
}
</script>
<style lang="sass" scoped>
.form-card
  border-radius: 12px !important
  overflow: hidden
.form-header
  background: #FFFFFF
.form-body
  background: #F8FAFC
  max-height: 70vh
  overflow-y: auto
.form-footer
  background: #FFFFFF
.section-block
  background: #FFFFFF
  border: 1px solid #E5E9F0
  border-radius: 10px
  padding: 16px 18px
.section-title
  font-size: 0.9rem
  font-weight: 600
  color: #1F2937
  display: flex
  align-items: center
.status-box
  background: #F8FAFC
  border: 1px solid #E5E9F0
  border-radius: 8px
.leading-tight
  line-height: 1.25
</style>
