<template>
<v-overlay :value="isLoading">
    <v-progress-circular indeterminate size="128"/>
  </v-overlay>
</template>
<script lang="js">
import Vue from "vue";
import Swal from 'sweetalert2'
import jwt from "jsonwebtoken"
import moment from "moment"
import Cookies from 'js-cookie'
import RequestError from "@/static/RequestError"
export default{
    methods: {
        customSearch (currentValue, search, item) {
            for (const [key, value] of Object.entries(item)) {
                if(value != null && value.toString().includes(search))
                    return true
            }
            return false
        },
        newEmptyCoach(){
            return {
                ID: null,
                coachName: null,
                password: null,
                phone: null,
                license: [],
                area: [],
                examAddress: [],
                language: null,
                price: null,
                intro: null,
                iconUrl: null,
                licenseUrl: [],
                isEnable: false,
                createdDate: null,
            }
        },
        newEmptyLicense(){
            return {
                ID: null,
                code: null,
                name_zh: null,
                name_cn: null,
                name_en: null,
                isEnable: false,
                createdDate: null,
            }
        },
        newEmptyUser(){
            return {
                ID: null,
                username: null,
                phone: null,
                email: null,
                password: null,
                hkid: null,
                hkidUrl: null,
                createdDate: null,
            }
        },
        newEmptyExamAddress(){
            return {
                ID: null,
                addressCode: null,
                district_zh: null,
                district_cn: null,
                district_en: null,
                address_zh: null,
                address_cn: null,
                address_en: null,
                isEnable: false,
                createdDate: null,
            }
        },
        languageCodeToName(code){
            if(code == "ZH")
                return "廣東話"
            else if(code == "CN")
                return "普通話"
            else if(code == "EN")
                return "英文"
            else
                return code
        },
        areaToName(code){
            if(Array.isArray(code))
                return code.map(item => this.areaToName(item)).join(", ")
            if(code == "KL&NT")
                return "九龍及新界"
            else if(code == "HK")
                return "香港"
            else
                return code
        },
        licenseToName(code, licenseList){
            if(Array.isArray(code))
                return code.map(item => this.licenseToName(item, licenseList)).join(", ")
            if(licenseList == null)
                return code
            const license = licenseList.find(l => l.code === code)
            return license != null && license.name_zh != null ? license.name_zh : code
        },
        isCurrentTokenValid(){
            var token = Cookies.get("admin-token")
            if(token == null || token == "" || token == "null")
                return false
            try{
                var decoded = jwt.verify(token, this.$store.state.jwtSecret)
                return moment(decoded.expiryDate).isAfter(moment())
            }catch(e){
                return false
            }
        },
        alert(title, content, icon, callback = function() {}) {
            if(title instanceof RequestError){
                if(title.isAuthError)
                    return
                title = title.message
            }
            Swal.fire({
                icon: icon != null ? icon : 'error',
                title: title,
                text: content != null ? content : ""
            }).then((result) => {
                callback()
            });
        },
        successAlert(title, content, callback = () => {}){
            Swal.fire({
                icon: "success",
                title: title,
                text: content != null ? content : ""
            }).then((result) => {
                callback()
            });
        },
        showStripePrice(price){
            if(price == null || price === "")
                return ""
            return price/100
        },
    },
    data(){
        return {
            isLoading: true
        }
    }
}
</script>
<style lang="sass" scoped>
</style>