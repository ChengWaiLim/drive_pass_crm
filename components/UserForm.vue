<template>
  <v-card class="form-card">
    <v-card-title class="d-flex align-center py-4 px-6 form-header">
      <v-avatar size="36" color="teal lighten-5" class="mr-3">
        <v-icon color="teal darken-1">{{ isCreateMode ? 'mdi-account-plus' : 'mdi-account-edit' }}</v-icon>
      </v-avatar>
      <div>
        <div class="text-h6 font-weight-bold leading-tight">{{ title }}</div>
        <div class="caption grey--text">
          {{ isCreateMode ? '填寫會員基本資料，身份證圖片將於建立後自動上傳' : '更新會員資料；證件圖片更換會即時上傳至伺服器' }}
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
            <v-icon small color="teal darken-1" class="mr-1">mdi-account-outline</v-icon>
            基本資料
          </div>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="item.username"
                label="會員名稱 *"
                placeholder="例如：陳小明"
                outlined
                dense
                :rules="rules.username"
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
              <v-text-field
                v-model="item.email"
                label="電郵地址（選填）"
                placeholder="例如：student@example.com"
                outlined
                dense
                type="email"
                prepend-inner-icon="mdi-email-outline"
                :rules="rules.email"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="item.hkid"
                label="身份證號碼（選填）"
                placeholder="例如：A123456(7)"
                outlined
                dense
                prepend-inner-icon="mdi-card-account-details-outline"
              ></v-text-field>
            </v-col>
          </v-row>
        </div>

        <!-- HKID Document -->
        <div class="section-block mb-5">
          <div class="section-title mb-3">
            <v-icon small color="teal darken-1" class="mr-1">mdi-file-document-outline</v-icon>
            身份證文件
          </div>
          <image-upload
            v-model="item.hkidUrl"
            label="身份證圖片"
            :owner-id="item.ID || ''"
            :upload-fn="uploadUserFile"
            :pending-files.sync="pendingHkidFiles"
            :disabled="submitting"
            @uploading="onHkidUploading"
          ></image-upload>
        </div>

        <!-- Password -->
        <div class="section-block">
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="section-title">
              <v-icon small color="teal darken-1" class="mr-1">mdi-lock-outline</v-icon>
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
      <div v-if="hkidUploading" class="caption primary--text d-flex align-center">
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
        {{ isCreateMode ? '創建會員' : '儲存修改' }}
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
    isBusy() {
      return this.hkidUploading || this.submitting
    },
    rules() {
      return {
        username: [v => (v != null && String(v).trim() !== "") || "請輸入會員名稱"],
        phone: [
          v => (v != null && String(v).trim() !== "") || "請輸入電話號碼",
          v => (!isNaN(v) && Number(v) > 0) || "電話號碼格式無效"
        ],
        email: [
          v => {
            if (v == null || String(v).trim() === "") return true
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) || "電郵格式無效"
          }
        ],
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
      this.pendingHkidFiles = []
      this.hkidUploading = false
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
    uploadUserFile(userID, file) {
      return BaseRequest.uploadUserFile(userID, file)
    },
    onHkidUploading(status) {
      this.hkidUploading = status
    },
    resetPasswordFields() {
      this.password = ""
      this.confirmPassword = ""
      this.passwordError = ""
      this.isSetPassword = false
      this.showPassword = false
    },
    handleCloseEdit() {
      this.resetPasswordFields()
      this.pendingHkidFiles = []
      this.hkidUploading = false
      this.$emit("close")
    },
    handleConfirmEdit() {
      if (this.$refs.form && !this.$refs.form.validate()) {
        return
      }
      var options = {
        hkidFiles: this.pendingHkidFiles.slice(),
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
    },
  },
  data() {
    return {
      formValid: true,
      password: "",
      confirmPassword: "",
      passwordError: "",
      showPassword: false,
      isSetPassword: false,
      pendingHkidFiles: [],
      hkidUploading: false,
    }
  },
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
.leading-tight
  line-height: 1.25
</style>
