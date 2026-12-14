//
//  ContentView.swift
//  SOLAKSIL
//
//  Created by 60157225 on 10/27/25.
//

import SwiftUI

struct ContentView: View {
    var body: some View {
        ZStack {
            // 배경 (다른 앱이 실행되는 공간)
            Color.clear
                .ignoresSafeArea()

            // 플로팅 버튼
            FloatingButtonView()
        }
    }
}

#Preview {
    ContentView()
}
