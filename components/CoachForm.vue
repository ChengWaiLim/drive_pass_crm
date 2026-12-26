<template>
        <v-card>
            <v-card-title class="text-h5">{{title}}</v-card-title>
            <v-container>
                <v-row>
                    <v-col cols="6">
                        <v-text-field v-model="item.coachName" hide-details label="師傅名稱" outlined></v-text-field>
                    </v-col>
                    <v-col cols="6">
                        <v-text-field v-model="item.phone" hide-details label="電語號碼" outlined type="number"></v-text-field>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="6">
                        <v-select v-model="item.license" multiple hide-details label="牌照" outlined :items="licenseList" item-text="name_zh" item-value="code"></v-select>
                    </v-col>
                    <v-col cols="6">
                        <v-select v-model="item.area" multiple hide-details label="地區" outlined :items="areaList" item-text="name_zh" item-value="code"></v-select>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="6">
                        <v-select v-model="item.language" hide-details label="語言" outlined :items="languageList" item-text="name" item-value="code"></v-select>
                    </v-col>
                    <v-col cols="6">
                        <v-text-field v-model="item.price" hide-details label="價格" outlined></v-text-field>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <v-select v-model="item.examAddress" multiple hide-details label="考試地址" outlined :items="examAddressList" item-text="address_zh" item-value="addressCode"></v-select>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <v-textarea v-model="item.intro" hide-details label="簡介" outlined rows="3"></v-textarea>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="6">
                        <image-upload
                            v-model="item.iconUrl"
                            label="頭像"
                            :owner-id="item.ID || ''"
                            :upload-fn="uploadCoachFile"
                            :pending-files.sync="pendingIconFiles"
                            @uploading="onIconUploading"
                        ></image-upload>
                    </v-col>
                    <v-col cols="6">
                        <image-upload
                            v-model="item.licenseUrl"
                            label="牌照圖片"
                            multiple
                            :owner-id="item.ID || ''"
                            :upload-fn="uploadCoachFile"
                            :pending-files.sync="pendingLicenseFiles"
                            @uploading="onLicenseUploading"
                        ></image-upload>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="6">
                        <v-switch v-model="item.isEnable" hide-details label="啟用"></v-switch>
                    </v-col>
                    <v-col v-if="!isCreateMode" cols="6">
                        <v-switch v-model="isSetPassword" hide-details label="設定密碼"></v-switch>
                    </v-col>
                </v-row>
                <v-divider class="mt-4 mb-4"/>
                <v-form v-if="isSetPassword || isCreateMode" ref="form" lazy-validation>
                    <div class="text-subtitle-1 mb-2">設定密碼</div>
                    <v-row>
                        <v-col cols="6">
                            <v-text-field v-model="password" hide-details label="密碼" outlined type="password"></v-text-field>
                        </v-col>
                        <v-col cols="6">
                            <v-text-field v-model="confirmPassword" label="確認密碼" outlined type="password" :error-messages="passwordError"></v-text-field>
                        </v-col>
                    </v-row>
                </v-form>
                <v-divider class="mt-4 mb-4"/>
            </v-container>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="blue darken-1" text :disabled="isUploading" @click="handleCloseEdit">取消</v-btn>
                <v-btn color="green darken-1" text :disabled="isUploading" :loading="isUploading" @click="handleConfirmEdit">確認</v-btn>
            </v-card-actions>
        </v-card>
</template>
<script lang="js">
//TODO addressList switch should have group
import Vue from "vue";
import BaseRequest from "@/static/BaseRequest";
export default{
    props: {
        title: {
            type: String,
            required: false,
            default: ""
        },
        item: {
            type: Object,
            required: true,
            default: () => {
                return {}
            }
        },
        areaList: {
            type: Array,
            required: true,
            default: () => {
                return []
            }
        },
        licenseList: {
            type: Array,
            required: true,
            default: () => {
                return []
            }
        },
        examAddressList: {
            type: Array,
            required: true,
            default: () => {
                return []
            }
        },
        isCreateMode: {
            type: Boolean,
            required: true,
            default: () => {
                return false
            }
        },
    },
    computed: {
        isUploading(){
            return this.iconUploading || this.licenseUploading
        }
    },
    methods: {
        uploadCoachFile(coachID, file){
            return BaseRequest.uploadCoachFile(coachID, file)
        },
        onIconUploading(status){
            this.iconUploading = status
        },
        onLicenseUploading(status){
            this.licenseUploading = status
        },
        resetPendingFiles(){
            this.pendingIconFiles = []
            this.pendingLicenseFiles = []
            this.iconUploading = false
            this.licenseUploading = false
        },
        resetPasswordFields(){
            this.password = ""
            this.confirmPassword = ""
            this.passwordError = ""
            this.isSetPassword = false
        },
        handleCloseEdit(){
            this.resetPendingFiles()
            this.resetPasswordFields()
            this.$emit("close")
        },
        handleConfirmEdit(){
            var pendingFiles = {
                iconFiles: this.pendingIconFiles.slice(),
                licenseFiles: this.pendingLicenseFiles.slice(),
                isSetPassword: this.isSetPassword
            }
            var shouldSetPassword = this.isCreateMode || this.isSetPassword
            if(!shouldSetPassword){
                this.passwordError = ""
                this.$emit("confirm", pendingFiles)
                return
            }
            var password = this.password == null ? "" : String(this.password)
            var confirmPassword = this.confirmPassword == null ? "" : String(this.confirmPassword)
            if(password.length < 6){
                this.passwordError = "密碼至少需要6個字元"
                return
            }
            if(password != confirmPassword){
                this.passwordError = "密碼不一致"
                return
            }
            this.passwordError = ""
            this.item.password = password
            this.$emit("confirm", pendingFiles)
        }
    },
    watch: {
        item(){
            this.resetPasswordFields()
            this.resetPendingFiles()
        }
    },
    data(){
        return {
            password: "",
            confirmPassword: "",
            passwordError: "",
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
</style>