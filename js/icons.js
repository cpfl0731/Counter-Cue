(function () {

  const artwork = {
    cafe: `
      <ellipse cx="16" cy="25" rx="13" ry="4" fill="#edbd89"/>
      <path d="M22 10h4a4.5 4.5 0 0 1 0 9h-4v-3h3.7a1.5 1.5 0 0 0 0-3H22Z" fill="#d75f36"/>
      <path d="M5 10h19v6a9.5 9.5 0 0 1-19 0Z" fill="#e07a4f"/>
      <path d="M19 10h5v6a9.5 9.5 0 0 1-9.5 9.5c3-1.8 4.5-5 4.5-9.5Z" fill="#d75f36"/>
      <ellipse cx="14.5" cy="10" rx="9.5" ry="3" fill="#f1c395"/>
      <ellipse cx="14.5" cy="10" rx="7.3" ry="1.7" fill="#ad412a"/>`,
    convenience: `
      <rect x="4" y="9" width="24" height="19" rx="2" fill="#f4d49e"/>
      <rect x="16" y="16" width="9" height="8" rx="1.5" fill="#68dada"/>
      <path d="m18 22 5-5h2l-5 6h-2Z" fill="#a8ebdc"/>
      <path d="M7 17a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 13 17v11H7Z" fill="#2fbea8"/>
      <path d="M5 7h22l3 5v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2Z" fill="#52d395"/>
      <path d="M9 7h4l-1 5H7Zm10 0h4l2 5h-5Z" fill="#def2ab"/>
      <rect x="2" y="12" width="28" height="3" rx="1.5" fill="#30c28a"/>`,
    restaurant: `
      <circle cx="16" cy="16" r="10" fill="#9bcaed"/>
      <circle cx="16" cy="16" r="7.1" fill="#f5faf9"/>
      <path d="M16 22a6 6 0 0 0 6-6 8 8 0 0 1-10 4.5A6 6 0 0 0 16 22Z" fill="#b3daf0"/>
      <path d="M1.5 5H3v6h1V5h1.5v6h1V5H8v6.5a3.25 3.25 0 0 1-2 3V26a1.25 1.25 0 1 1-2.5 0V14.5a3.25 3.25 0 0 1-2-3Zm29 0v21a1.25 1.25 0 1 1-2.5 0V18h-1a1 1 0 0 1-1-1V11c0-3 2-6 4.5-6Z" fill="#3c89cb"/>`,
    beauty: `
      <path d="M11 13V8c0-2.5 3.5-4.9 8.4-5.5A1.5 1.5 0 0 1 21 4v9Z" fill="#ea6986"/>
      <path d="M18.3 4.3 21 3v10h-2.7Z" fill="#dd4975"/>
      <rect x="9" y="12" width="14" height="16" rx="3" fill="#ca36a0"/>
      <path d="M18.5 13H23v12a3 3 0 0 1-3 3h-1.5Z" fill="#b02d97"/>
      <rect x="9" y="13" width="14" height="4" fill="#eeb57b"/>`,
    listen: `
      <path d="M7 14a9.3 9.3 0 0 1 18.6 0c0 4.1-3.8 6.3-5.9 9.6-1.6 2.4-2 4.7-5.7 4.7a5 5 0 0 1-5-5v-2.5a2 2 0 1 1 4 0v2a1.1 1.1 0 0 0 2.2.3c.8-3.5 6-5.4 6-9.1a4.8 4.8 0 0 0-9.6 0 2.3 2.3 0 1 1-4.6 0Z" fill="#e7a352"/>
      <path d="M13 14a3.4 3.4 0 0 1 6.8 0c0 1.8-1.3 3-2.8 3.5a2 2 0 0 1-2.5-1.8A1.6 1.6 0 0 1 13 14Z" fill="#f1ba70"/>`,
    wait: `
      <path d="M9 6h14v5c0 2.2-2 4.2-4 5 2 1 4 3 4 5.5V26H9v-4.5c0-2.5 2-4.5 4-5.5-2-.8-4-2.8-4-5Z" fill="#99e5e1"/>
      <path d="M11 11h10c-.8 2.4-3 3-5 5-2-2-4.2-2.6-5-5Zm0 13c0-1.9 2.4-3.7 5-5 2.6 1.3 5 3.1 5 5Z" fill="#edab60"/>
      <rect x="7" y="4" width="18" height="3" rx="1.5" fill="#36c3bb"/>
      <rect x="7" y="25" width="18" height="3" rx="1.5" fill="#36c3bb"/>`,
    payment: `
      <rect x="3" y="7" width="26" height="18" rx="4" fill="#5da4de"/>
      <path d="M3 12h26v4H3Z" fill="#2b7dc6"/>
      <rect x="7" y="19" width="7" height="3" rx="1" fill="#f4d599"/>
      <circle cx="23" cy="20.5" r="2.2" fill="#b0ddf2"/>`,
    unavailable: `
      <circle cx="16" cy="16" r="12.2" fill="#db484c"/>
      <circle cx="16" cy="16" r="8.6" fill="#f7dad5"/>
      <path d="M8 10.5 10.5 8 24 21.5 21.5 24Z" fill="#db484c"/>`,
    refund: `
      <path d="M7 6h18v17l-3 3-3-2-3 2-3-2-3 2-3-3Z" fill="#a3ead1"/>
      <path d="M20.5 9A1.5 1.5 0 0 1 22 10.5v1A1.5 1.5 0 0 1 20.5 13h-5.3l1.4 1.4a1.6 1.6 0 1 1-2.3 2.2l-4.2-4.2a1.7 1.7 0 0 1 0-2.4l4.2-4.2a1.6 1.6 0 1 1 2.3 2.2L15.2 9Z" fill="#2bc18f"/>
      <rect x="11" y="20" width="9" height="1.5" rx=".75" fill="#5fd7b3"/>`,
    milk: `
      <path d="M10 4h11v4l4 5v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V13l3-5Z" fill="#b1dbf1"/>
      <path d="M18 4h3v4l4 5v13a2 2 0 0 1-2 2h-5Z" fill="#8bc2e9"/>
      <path d="M9 4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v3H9Z" fill="#3f8fd3"/>
      <path d="M7 15h11v9H7Z" fill="#5baade"/>
      <path d="M13 16.5c-1.1 1.5-2.2 2.8-2.2 4a2.2 2.2 0 0 0 4.4 0c0-1.2-1.1-2.5-2.2-4Z" fill="#f8fbfa"/>`,
    takeawayCup: `
      <path d="M7 9h18l-2.2 17.2A2 2 0 0 1 20.8 28h-9.6a2 2 0 0 1-2-1.8Z" fill="#f2d09e"/>
      <path d="M19.5 9H25l-2.2 17.2a2 2 0 0 1-2 1.8h-3Z" fill="#e8b978"/>
      <path d="M7.6 14h16.8l-.9 7.5h-15Z" fill="#db7d48"/>
      <circle cx="16" cy="17.75" r="1.8" fill="#f7dfab"/>
      <path d="M10 7V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1Z" fill="#59d595"/>
      <rect x="5" y="7" width="22" height="4" rx="1.9" fill="#2ebe84"/>`,
    bell: `
      <path d="M5 24c0-7 4.8-12.4 11-12.4S27 17 27 24Z" fill="#ebae53"/>
      <path d="M16 11.6c6.2 0 11 5.4 11 12.4h-5.2c0-6-2-10.5-5.8-12.4Z" fill="#df8f34"/>
      <rect x="14" y="8" width="4" height="5" rx="1.7" fill="#dd8025"/>
      <rect x="3" y="23" width="26" height="4" rx="2" fill="#d66b29"/>
      <path d="m7 8-3-3 1.7-1.7 3 3Zm19 0-1.7-1.7 3-3L29 5Z" fill="#da934a"/>`,
    drinkSwap: `
      <path d="M7.5 10h17l-2 16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2Z" fill="#e6af77"/>
      <path d="M9.5 6h13l1.5 4H8Z" fill="#efbc87"/>
      <rect x="6" y="9" width="20" height="3" rx="1.4" fill="#d26e2d"/>
      <circle cx="21" cy="21" r="8" fill="#30c699"/>
      <path d="m24.5 18.7-2.7-2.3v1.4h-2.1c-1.5 0-2.7 1.2-2.7 2.7v.6h1.5v-.6c0-.7.5-1.2 1.2-1.2h2.1V21Zm-7 4.5 2.7 2.3v-1.4h2.1c1.5 0 2.7-1.2 2.7-2.7v-.6h-1.5v.6c0 .7-.5 1.2-1.2 1.2h-2.1v-1.7Z" fill="#f2f8e7"/>`,
    reusableCup: `
      <path d="M8 8h16l-1.5 17.5A2.7 2.7 0 0 1 19.8 28h-7.6a2.7 2.7 0 0 1-2.7-2.5Z" fill="#63d8ab"/>
      <path d="M18.5 8H24l-1.5 17.5a2.7 2.7 0 0 1-2.7 2.5h-2.5Z" fill="#41cfa7"/>
      <rect x="7" y="5" width="18" height="5" rx="2.3" fill="#2cbc92"/>
      <path d="M12 22c-1-4.7 3.4-7.7 8.6-7.1.1 4.1-2 7.8-6.2 7.3l-1.4 1.3-.8-.8 2.4-2.8 2.6-2.6c-2.1.9-4 2.7-5.2 4.7Z" fill="#e6f0b3"/>`,
    location: `
      <ellipse cx="16" cy="27.5" rx="10" ry="2" fill="#f1d5b1"/>
      <path d="M16 3a9 9 0 0 1 9 9c0 5-4.1 9.8-7.7 14a1.7 1.7 0 0 1-2.6 0C11.1 21.8 7 17 7 12a9 9 0 0 1 9-9Z" fill="#d94850"/>
      <path d="M16 3a9 9 0 0 1 9 9c0 5-4.1 9.8-7.7 14l-.8.6c3-5 5.5-10.1 5.5-14.6a9 9 0 0 0-6-9Z" fill="#d5324b"/>
      <circle cx="16" cy="12" r="3.8" fill="#ffece3"/>`,
    priceTag: `
      <path d="M4 7a2 2 0 0 1 2-2h10l12 12a2.2 2.2 0 0 1 0 3.1l-8 8a2.2 2.2 0 0 1-3.1 0L4 15Z" fill="#e99e5d"/>
      <path d="M4 14 19 29l1-.8 8-8a2.2 2.2 0 0 0 0-3.1l-1-1-8.8 8.4Z" fill="#dc7c40"/>
      <circle cx="9.5" cy="10.5" r="2.4" fill="#fff0d0"/>
      <path d="M19.5 12h1.4l-3.7 8h-1.4Zm-3.7 3.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm5.1 4.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z" fill="#fff2dc"/>`,
    microwave: `
      <rect x="2" y="7" width="28" height="18" rx="3" fill="#57d0d0"/>
      <path d="M2 22h28a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#36bfc3"/>
      <rect x="5" y="10" width="17" height="12" rx="2" fill="#2891a6"/>
      <rect x="7" y="12" width="13" height="8" rx="1" fill="#92e0e5"/>
      <path d="m8 18 6-6h3l-7 8H8Z" fill="#cde5df"/>
      <rect x="24" y="11" width="3" height="3" rx="1" fill="#f3ce82"/>
      <circle cx="25.5" cy="18.5" r="1.5" fill="#e4e9de"/>`,
    shoppingBag: `
      <path d="M11 11V8a5 5 0 0 1 10 0v3h-2V8a3 3 0 0 0-6 0v3Z" fill="#bd3181"/>
      <path d="M7 10h18l2 16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#e070aa"/>
      <path d="M20 10h5l2 16a2 2 0 0 1-2 2h-4Z" fill="#d34fa2"/>
      <path d="M11 14a1.25 1.25 0 0 1 2.5 0v1.5a2.5 2.5 0 0 0 5 0V14a1.25 1.25 0 0 1 2.5 0v1.5a5 5 0 0 1-10 0Z" fill="#f3b0d1"/>`,
    transit: `
      <path d="m10 23 3 1-3 5H6Zm9 1 3-1 4 6h-4Z" fill="#336ec8"/>
      <rect x="7" y="4" width="18" height="22" rx="5" fill="#5697d7"/>
      <path d="M20 4h.5A4.5 4.5 0 0 1 25 8.5v13a4.5 4.5 0 0 1-4.5 4.5H20Z" fill="#3c8acf"/>
      <rect x="9.5" y="8" width="13" height="9" rx="1.5" fill="#d0e6e6"/>
      <rect x="15" y="8" width="2" height="9" fill="#5697d7"/>
      <circle cx="12" cy="21" r="1.6" fill="#fadea6"/>
      <circle cx="20" cy="21" r="1.6" fill="#fadea6"/>`,
    chair: `
      <path d="M8 7a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v12H8Z" fill="#dd9053"/>
      <path d="M18 4h2a3 3 0 0 1 3 3v12h-5Z" fill="#d3762f"/>
      <rect x="9" y="20" width="3" height="9" rx="1.3" fill="#c1602b"/>
      <rect x="20" y="20" width="3" height="9" rx="1.3" fill="#c1602b"/>
      <rect x="6" y="17" width="20" height="6" rx="2.2" fill="#e6ab6a"/>
      <path d="M8 14h15v2H8Z" fill="#ecb57a"/>`,
    orderNotes: `
      <rect x="5" y="4" width="20" height="25" rx="3.3" fill="#ebbc83"/>
      <rect x="7" y="5" width="17" height="22" rx="2.4" fill="#fff1d8"/>
      <path d="M11 10h9v1.5h-9zm0 4h9v1.5h-9zm0 4h6v1.5h-6zm0 4h4v1.5h-4z" fill="#d0843c"/>
      <path d="m18 21 8.1-10a1.8 1.8 0 0 1 2.8 2.3l-8 10-4.1 1.5Z" fill="#db7e42"/>
      <path d="m18 21 2.9 2.3-4.1 1.5Z" fill="#ba5f2d"/>`,
    billClipboard: `
      <rect x="5.5" y="5" width="21" height="24" rx="3.5" fill="#d37136"/>
      <path d="M22 5h1a3.5 3.5 0 0 1 3.5 3.5v17A3.5 3.5 0 0 1 23 29h-1Z" fill="#c16028"/>
      <path d="M9 8h14v16l-2 2-2.5-1.4L16 26l-2.5-1.4L11 26l-2-2Z" fill="#fffdf5"/>
      <rect x="11" y="3.5" width="10" height="5.5" rx="1.8" fill="#e8a76f"/>
      <path d="M12 13h8v1.5h-8zm0 4h8v1.5h-8zm0 4h5v1.5h-5z" fill="#cf844a"/>`,
    dish: `
      <ellipse cx="16" cy="25" rx="13" ry="3.5" fill="#f0bf8f"/>
      <path d="M5 22a11 11 0 0 1 22 0Z" fill="#76b6e0"/>
      <path d="M16 11a11 11 0 0 1 11 11h-5a12.5 12.5 0 0 0-6-11Z" fill="#4a9bd3"/>
      <rect x="13.5" y="8" width="5" height="4" rx="2" fill="#3486cb"/>
      <rect x="3" y="21" width="26" height="3" rx="1.5" fill="#3e9acf"/>`,
    leftoverBag: `
      <path d="M7 12V6a2 2 0 0 1 2-2h3a1.5 1.5 0 0 1 1.5 1.5V9h5V5.5A1.5 1.5 0 0 1 20 4h3a2 2 0 0 1 2 2v6l2 11.7a4 4 0 0 1-4 4.7H9a4 4 0 0 1-4-4.7Z" fill="#b7ebda"/>
      <path d="M8 12V6a1 1 0 0 1 1-1h2.5v5h9V5H23a1 1 0 0 1 1 1v6l1 11.6c.2 1.9-1 3.4-3 3.4H10c-2 0-3.2-1.5-3-3.4Z" fill="#fffdf8"/>
      <rect x="9" y="16" width="14" height="9" rx="2.3" fill="#e5aa70"/>
      <rect x="8.5" y="15" width="15" height="4" rx="1.5" fill="#f2cb98"/>
      <path d="M21 20h4v5l-2 1.5h-3Z" fill="#e8eee7"/>`,
    beautyDisplay: `
      <rect x="3.5" y="13" width="8.5" height="7" rx="1.5" fill="#f09aa7"/>
      <path d="M4.2 13h7.1v2H4.2Z" fill="#dc577f"/>
      <rect x="14" y="10" width="6.5" height="10" rx="1.5" fill="#8b7be2"/>
      <path d="M16 10V6h5v1.6h-3.4V10Z" fill="#5f46d1"/>
      <path d="M24 13V8l3-2h1v7Z" fill="#e35577"/>
      <rect x="23" y="12" width="6" height="8" rx="1" fill="#f1b77f"/>
      <rect x="2" y="20" width="28" height="3" rx="1.5" fill="#cf6d3e"/>
      <path d="M5.5 23h21v4a1 1 0 0 1-1 1h-19a1 1 0 0 1-1-1Z" fill="#e7a577"/>
      <rect x="13" y="24.7" width="6" height="1.4" rx=".7" fill="#cf6d3e"/>`,
    passport: `
      <rect x="6" y="4" width="20" height="24" rx="3" fill="#b636c7"/>
      <path d="M9 4h2v24H9Z" fill="#892eac"/>
      <circle cx="18" cy="14" r="5" fill="#edbd7a"/>
      <path d="M17.4 9h1.2v10h-1.2ZM13 13.4h10v1.2H13Z" fill="#c93ebf"/>
      <rect x="14" y="22" width="8" height="1.6" rx=".8" fill="#edbd7a"/>`,
    tester: `
      <path d="M11 10h11v4l2 3v9a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V17l3-3Z" fill="#e481ab"/>
      <path d="M19 10h3v4l2 3v9a2 2 0 0 1-2 2h-3Z" fill="#d5559d"/>
      <rect x="10" y="9" width="13" height="4" rx="1.6" fill="#c6359d"/>
      <path d="M14 9V5a1 1 0 0 1 1-1h9a1.2 1.2 0 1 1 0 2.4h-7V9Z" fill="#c6359d"/>
      <rect x="11.5" y="17.5" width="9" height="6" rx="2" fill="#fae5eb"/>`,
    stock: `
      <path d="m4 9 12-5 12 5v15l-12 5-12-5Z" fill="#e2a769"/>
      <path d="m16 14 12-5v15l-12 5Z" fill="#d58945"/>
      <path d="m4 9 12-5 12 5-12 5Z" fill="#f0c791"/>
      <path d="m9 7 12 5v5l-4 1.7v-5L5 8.6Z" fill="#f5dbae"/>
      <rect x="8" y="19" width="5" height="3" rx=".75" fill="#f1d6a7"/>`,
    gift: `
      <rect x="6" y="12" width="20" height="16" rx="2.5" fill="#e67284"/>
      <path d="M22 12h4v13.5a2.5 2.5 0 0 1-2.5 2.5H22Z" fill="#db567f"/>
      <rect x="4" y="9" width="24" height="6" rx="2" fill="#f0939c"/>
      <path d="M14.5 11C8 11 7 6.7 9.6 4.6c2-1.5 5.1.1 6.4 3.1 1.3-3 4.4-4.6 6.4-3.1C25 6.7 24 11 17.5 11v17h-3Zm-1.4-2.8c-.7-1.4-1.8-1.8-2.3-1.2-.4.6.3 1.2 2.3 1.2Zm5.8 0c2 0 2.7-.6 2.3-1.2-.5-.6-1.6-.2-2.3 1.2Z" fill="#cf3e8c"/>`,
    moisture: `
      <path d="M16 3c2.3 3.9 10 11.8 10 16a10 10 0 1 1-20 0c0-4.2 7.7-12.1 10-16Z" fill="#5caae0"/>
      <path d="M19 8c3.2 4 7 8.3 7 11a10 10 0 0 1-15.1 8.6A10.7 10.7 0 0 0 22 17.5c0-2.6-1.2-6.1-3-9.5Z" fill="#4194d7"/>
      <path d="M10 17c.3-1 1-2.1 1.9-2.9a1.4 1.4 0 0 1 1.9 2c-.7.6-1.1 1.2-1.3 2a1.4 1.4 0 0 1-2.5-1.1Z" fill="#b1ebf2"/>`,
    shades: `
      <rect x="5" y="6" width="9" height="19" rx="2.7" transform="rotate(-17 9 20)" fill="#cf6a44"/>
      <rect x="11" y="4" width="9" height="21" rx="2.7" fill="#df8463"/>
      <rect x="17.5" y="5" width="9" height="20" rx="2.7" transform="rotate(17 20 24)" fill="#f3c094"/>
      <path d="M17 23a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6Z" fill="#c64e35"/>`,
    fragrance: `
      <path d="M27 5c-10-1.5-21 3.4-21 12 0 3.5 3 6 6.5 6C21.3 23 27 15.2 27 5Z" fill="#54d288"/>
      <path d="M27 5c-1.3 7.4-6.9 16-14.5 18a6.7 6.7 0 0 1-4.7-1.7l9.8-8Z" fill="#33cb87"/>
      <path d="M5.4 27.6a1.5 1.5 0 0 1 0-2.2L19 12a1.4 1.4 0 0 1 2 2l-13.4 14a1.5 1.5 0 0 1-2.2-.4Z" fill="#2cb88c"/>`,
    mealAndBill: `
      <path d="M5 12a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2l2 13a2.4 2.4 0 0 1-2.4 2.8H5.4A2.4 2.4 0 0 1 3 25Z" fill="#d6e2db"/>
      <path d="M9 10V7.5a4.5 4.5 0 0 1 9 0V10h-2V7.5a2.5 2.5 0 0 0-5 0V10Z" fill="#56cf9a"/>
      <rect x="7.5" y="17" width="11" height="7" rx="2" fill="#df985b"/>
      <rect x="7" y="16" width="12" height="3" rx="1.5" fill="#eebe84"/>
      <rect x="18" y="10" width="11" height="17" rx="2.2" fill="#d26f35"/>
      <path d="M20 12h7v11l-1.8 1-1.7-.8-1.8.8-1.7-1Z" fill="#fff8e9"/>
      <path d="M21.5 15h4v1h-4zm0 3h4v1h-4z" fill="#d07f45"/>`,
    workTab: `
      <path d="M11 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2h-2V7h-6v2Z" fill="#c1632b"/>
      <rect x="3" y="9" width="26" height="18" rx="4" fill="#db8148"/>
      <path d="M3 13h26v5a25 25 0 0 1-26 0Z" fill="#cb622d"/>
      <rect x="3" y="9" width="26" height="8" rx="4" fill="#e7a46c"/>
      <rect x="14" y="15" width="4" height="5" rx="1.4" fill="#f5d890"/>`,
    favoritesTab: `
      <path d="M14.4 4.9a1.8 1.8 0 0 1 3.2 0l2.8 5.6 6.2.9a1.8 1.8 0 0 1 1 3.1l-4.5 4.4 1.1 6.2a1.8 1.8 0 0 1-2.6 1.9L16 24l-5.6 3a1.8 1.8 0 0 1-2.6-1.9L9 18.9l-4.5-4.4a1.8 1.8 0 0 1 1-3.1l6.1-.9Z" fill="#ffe500"/>
      <path d="m16 24-5.6 3a1.8 1.8 0 0 1-2.6-1.9L9 18.9 16 15l7.1 3.9 1.1 6.2a1.8 1.8 0 0 1-2.6 1.9Z" fill="#ffd000"/>`,
    practiceTab: `
      <circle cx="15" cy="17" r="11" fill="#f25c64"/>
      <circle cx="15" cy="17" r="7.9" fill="#f8d9dc"/>
      <circle cx="15" cy="17" r="4.6" fill="#e31b34"/>
      <path d="m15 17 10-10 1.6 1.6-10 10a1.1 1.1 0 1 1-1.6-1.6Z" fill="#ad5d2d"/>
      <path d="m22 9 .7-4 3.5-2.6.3 3.5 3.5.3-2.6 3.5-4 .7Z" fill="#e9b365"/>`,
    settingsTab: `
      <path d="m13 4 6 0 .8 3.4 2.5 1.5 3.4-1 3 5.2-2.5 2.4v3l2.5 2.4-3 5.2-3.4-1-2.5 1.5-.8 3.4h-6l-.8-3.4-2.5-1.5-3.4 1-3-5.2 2.5-2.4v-3l-2.5-2.4 3-5.2 3.4 1 2.5-1.5Z" fill="#579dd0"/>
      <circle cx="16" cy="17" r="6.2" fill="#3389c6"/>
      <circle cx="16" cy="17" r="4.3" fill="#e3edf0"/>`,
    keyboard: `
      <rect x="2.5" y="7" width="27" height="18" rx="4" fill="#d98e49"/>
      <rect x="4" y="8" width="24" height="14" rx="3" fill="#f2cf98"/>
      <path d="M6 11h3v2.5H6zm4 0h3v2.5h-3zm4 0h3v2.5h-3zm4 0h3v2.5h-3zm4 0h3v2.5h-3zM6 15h3v2.5H6zm4 0h3v2.5h-3zm4 0h3v2.5h-3zm4 0h3v2.5h-3zm4 0h3v2.5h-3zM10 19h11v1.5H10z" fill="#c26a2c"/>`,
    microphone: `
      <rect x="11" y="3" width="10" height="18" rx="5" fill="#4cd09b"/>
      <path d="M16 3a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5Z" fill="#30c494"/>
      <path d="M8 13a1.2 1.2 0 0 1 1.2 1.2V16a6.8 6.8 0 1 0 13.6 0v-1.8a1.2 1.2 0 0 1 2.4 0V16a9.2 9.2 0 0 1-8 9.1v2.4h3a1.2 1.2 0 0 1 0 2.4h-8.4a1.2 1.2 0 0 1 0-2.4h3v-2.4a9.2 9.2 0 0 1-8-9.1v-1.8A1.2 1.2 0 0 1 8 13Z" fill="#28af89"/>`,
    profile: `
      <circle cx="16" cy="9.3" r="5.3" fill="#4cd09b"/>
      <path d="M16 4a5.3 5.3 0 0 1 0 10.6 6.9 6.9 0 0 0 0-10.6Z" fill="#30c494"/>
      <path d="M5.2 25.3C6.6 19.9 10.8 17 16 17s9.4 2.9 10.8 8.3c.3 1.1-.5 2.2-1.7 2.2H6.9c-1.2 0-2-1.1-1.7-2.2Z" fill="#28af89"/>
      <path d="M16 17c-5.2 0-9.4 2.9-10.8 8.3-.3 1.1.5 2.2 1.7 2.2h5c-.6-4.4 1-8.5 4.1-10.5Z" fill="#30c494"/>`,
    speaker: `
      <path d="M9 11.5 16 6a1.6 1.6 0 0 1 2.6 1.3v17.4A1.6 1.6 0 0 1 16 26l-7-5.5H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" fill="#30c494"/>
      <path d="M5 11.5h4v9H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" fill="#28af89"/>
      <path d="M21.2 11.2a1.2 1.2 0 0 1 1.7 0 6.8 6.8 0 0 1 0 9.6 1.2 1.2 0 1 1-1.7-1.7 4.4 4.4 0 0 0 0-6.2 1.2 1.2 0 0 1 0-1.7Z" fill="#28af89"/>
      <path d="M24.4 8a1.2 1.2 0 0 1 1.7 0 11.3 11.3 0 0 1 0 16 1.2 1.2 0 1 1-1.7-1.7 8.9 8.9 0 0 0 0-12.6 1.2 1.2 0 0 1 0-1.7Z" fill="#4cd09b"/>`,
    bookmark: `
      <path d="M9 4h14a2 2 0 0 1 2 2v21a1.3 1.3 0 0 1-2 .9L16 23l-7 4.9a1.3 1.3 0 0 1-2-.9V6a2 2 0 0 1 2-2Z" fill="#58d498"/>
      <path d="M21 4h2a2 2 0 0 1 2 2v21a1.3 1.3 0 0 1-2 .9L21 26Z" fill="#32c98e"/>
      <rect x="11" y="9" width="10" height="1.8" rx=".9" fill="#e9f2e2"/>`,
    conversation: `
      <path d="M7 7h18a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H12l-5 4v-4a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z" fill="#4fcfb6"/>
      <path d="M3 19h26v1a4 4 0 0 1-4 4H12l-5 4v-4a4 4 0 0 1-4-4Z" fill="#34ccb3"/>
      <circle cx="11" cy="15.5" r="1.3" fill="#f5f8e9"/>
      <circle cx="16" cy="15.5" r="1.3" fill="#f5f8e9"/>
      <circle cx="21" cy="15.5" r="1.3" fill="#f5f8e9"/>`,
  };

  function illustration(name) {
    const shape = Object.hasOwn(artwork, name) ? artwork[name] : artwork.conversation;
    return `<svg class="app-illustration" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${shape}</svg>`;
  }

  window.COUNTER_CUE_ICONS = { illustration };
})();

