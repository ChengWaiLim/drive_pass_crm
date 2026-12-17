<template>
    <div>
        <div class="text-subtitle-2 mb-2">{{label}}</div>
        <v-row v-if="multiple">
            <v-col v-for="(url, index) in urls" :key="index" cols="4">
                <v-img :src="url" max-height="120" contain></v-img>
                <v-btn text small color="red" @click="remove(index)">移除</v-btn>
            </v-col>
        </v-row>
        <div v-else-if="value != null && value !== ''" class="mb-2">
            <v-img :src="value" max-height="160" contain></v-img>
            <v-btn text small color="red" @click="clear">移除</v-btn>
        </div>
        <v-file-input v-model="file" :label="label" accept="image/png, image/jpeg" outlined hide-details :multiple="multiple" :loading="uploading" prepend-icon="mdi-camera" @change="onFileChange"></v-file-input>
        <div v-if="errorMessage != ''" class="error--text text-caption mt-1">{{errorMessage}}</div>
    </div>
</template>
<script lang="js">
import BaseRequest from "@/static/BaseRequest"
import RequestError from "@/static/RequestError"
export default{
    props: {
        value: {
            required: false,
            default: null
        },
        label: {
            type: String,
            required: false,
            default: ""
        },
        multiple: {
            type: Boolean,
            required: false,
            default: false
        },
    },
    computed: {
        urls(){
            return Array.isArray(this.value) ? this.value : []
        },
    },
    methods: {
        async onFileChange(file){
            if(file == null || (Array.isArray(file) && file.length == 0))
                return
            var files = this.multiple ? file : [file]
            this.uploading = true
            this.errorMessage = ""
            try{
                var uploaded = []
                for(var i = 0; i < files.length; i++){
                    if(files[i] == null)
                        continue
                    uploaded.push(await BaseRequest.uploadImage(files[i]))
                }
                if(this.multiple)
                    this.$emit("input", this.urls.concat(uploaded))
                else if(uploaded.length > 0)
                    this.$emit("input", uploaded[0])
            }catch(e){
                this.errorMessage = e instanceof RequestError ? e.message : "上傳失敗"
            }finally{
                this.uploading = false
                this.file = this.multiple ? [] : null
            }
        },
        remove(index){
            var next = this.urls.slice()
            next.splice(index, 1)
            this.$emit("input", next)
        },
        clear(){
            this.$emit("input", null)
        },
    },
    data(){
        return {
            file: null,
            uploading: false,
            errorMessage: "",
        }
    }
}
</script>
<style lang="sass" scoped>
</style>
