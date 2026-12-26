<template>
        <v-card>
            <v-card-title class="text-h5">{{title}}</v-card-title>
            <v-container>
                <v-row>
                    <v-col cols="6">
                        <v-text-field v-model="item.username" hide-details label="會員名稱" outlined></v-text-field>
                    </v-col>
                    <v-col cols="6">
                        <v-text-field v-model="item.phone" hide-details label="電話號碼" outlined type="number"></v-text-field>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="6">
                        <v-text-field v-model="item.email" hide-details label="電郵地址" outlined type="email"></v-text-field>
                    </v-col>
                    <v-col cols="6">
                        <v-text-field v-model="item.hkid" hide-details label="身份證號碼" outlined></v-text-field>
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <image-upload
                            v-model="item.hkidUrl"
                            label="身份證圖片"
                            :owner-id="item.ID || ''"
                            :upload-fn="uploadUserFile"
                            :pending-files.sync="pendingHkidFiles"
                            @uploading="onHkidUploading"
                        ></image-upload>
                    </v-col>
                </v-row>
                <v-row v-if="!isCreateMode">
                    <v-col cols="6">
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
                <v-btn color="blue darken-1" text :disabled="hkidUploading" @click="handleCloseEdit">取消</v-btn>
                <v-btn color="green darken-1" text :disabled="hkidUploading" :loading="hkidUploading" @click="handleConfirmEdit">確認</v-btn>
            </v-card-actions>
        </v-card>
</template>
<script lang="js">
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
        isCreateMode: {
            type: Boolean,
            required: false,
            default: false
        },
    },
    watch: {
        item(){
            this.resetPasswordFields()
            this.pendingHkidFiles = []
            this.hkidUploading = false
        }
    },
    methods: {
        uploadUserFile(userID, file){
            return BaseRequest.uploadUserFile(userID, file)
        },
        onHkidUploading(status){
            this.hkidUploading = status
        },
        resetPasswordFields(){
            this.password = ""
            this.confirmPassword = ""
            this.passwordError = ""
            this.isSetPassword = false
        },
        handleCloseEdit(){
            this.resetPasswordFields()
            this.pendingHkidFiles = []
            this.hkidUploading = false
            this.$emit("close")
        },
        handleConfirmEdit(){
            var payload = {
                hkidFiles: this.pendingHkidFiles.slice(),
                isSetPassword: this.isSetPassword
            }
            var shouldSetPassword = this.isCreateMode || this.isSetPassword
            if(!shouldSetPassword){
                this.passwordError = ""
                this.$emit("confirm", payload)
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
            this.$emit("confirm", payload)
        },
    },
    data(){
        return {
            password: "",
            confirmPassword: "",
            passwordError: "",
            isSetPassword: false,
            pendingHkidFiles: [],
            hkidUploading: false,
        }
    },
}
</script>
<style lang="sass" scoped>
</style>
